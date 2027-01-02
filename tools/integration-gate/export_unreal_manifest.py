#!/usr/bin/env python3
"""Generate an integration-gate rig manifest from the Unreal side.

Run inside the Unreal editor (the ``unreal`` module is provided by the
editor; the rest is the standard library), for example:

    UnrealEditor-Cmd PROJECT.uproject -run=pythonscript \
        -script="export_unreal_manifest.py /Game/Rig/roundtrip_hero out.json roundtrip_hero"

Arguments after the script path: SKELETAL_MESH_ASSET_PATH OUTPUT.json
[ASSET_NAME] [ANIMATION_FOLDER]. If no arguments arrive, the environment
variables EF_MANIFEST_MESH, EF_MANIFEST_OUT, EF_MANIFEST_NAME and
EF_MANIFEST_ANIMATION_FOLDER are used instead.

The manifest is written in the exact format ``check_roundtrip.py`` reads.
Everything in it is measured from the imported Unreal assets themselves:

- the Skeletal Mesh's imported bounds (centimeters converted to meters),
- its material slot names, its Skeleton's bone names (via the editor's
  SkeletalMeshEditorSubsystem bone list, with the reference pose as a
  fallback), and the play lengths of the Animation Sequences in the
  project that use that Skeleton.

Nothing is read from the Blender side or from any Blender manifest: the two
manifests are generated independently so the gate can genuinely fail.

Verified against Unreal Engine 5.9's editor Python API. Note that this
version exposes the Skeleton as an editor property, not a get_skeleton()
method, and bone names through the editor subsystem / reference pose, not
through the Skeleton object itself.
"""

import json
import os
import sys

import unreal


def arguments():
    argv = list(sys.argv)
    for index, token in enumerate(argv):
        if token.endswith("export_unreal_manifest.py"):
            args = argv[index + 1:]
            if args:
                return args
    mesh = os.environ.get("EF_MANIFEST_MESH")
    out = os.environ.get("EF_MANIFEST_OUT")
    if mesh and out:
        return [mesh, out, os.environ.get("EF_MANIFEST_NAME", ""),
                os.environ.get("EF_MANIFEST_ANIMATION_FOLDER", "")]
    raise SystemExit(__doc__)


def skeleton_of(obj):
    try:
        return obj.get_editor_property("skeleton")
    except Exception:
        return None


def bone_names(mesh, skeleton):
    """All bone names of the imported skeleton, from Unreal's own data."""
    subsystem = unreal.get_editor_subsystem(unreal.SkeletalMeshEditorSubsystem)
    if subsystem is not None:
        for target in (mesh, skeleton):
            try:
                infos = subsystem.list_bones(target)
            except Exception:
                continue
            if infos:
                # list_bones returns SkeletalMeshEditorBoneInfo structs;
                # each carries the bone's name in its `name` field.
                names = []
                for info in infos:
                    name = getattr(info, "name", info)
                    names.append(str(name))
                return sorted(names)
    if skeleton is not None:
        try:
            pose = skeleton.get_reference_pose()
            names = pose.get_bone_names()
            if names:
                return sorted(str(name) for name in names)
        except Exception:
            pass
    raise SystemExit(
        "could not enumerate bone names: SkeletalMeshEditorSubsystem."
        "list_bones and Skeleton.get_reference_pose().get_bone_names() "
        "both unavailable in this Unreal version")


def build_manifest(mesh_path, asset_name=None, animation_folder=None):
    mesh = unreal.load_asset(mesh_path)
    if mesh is None or not isinstance(mesh, unreal.SkeletalMesh):
        raise SystemExit(f"not a Skeletal Mesh asset: {mesh_path}")
    skeleton = skeleton_of(mesh)
    if skeleton is None:
        raise SystemExit(f"Skeletal Mesh has no Skeleton: {mesh_path}")

    bounds = mesh.get_imported_bounds()
    extent = bounds.box_extent
    bounding_box = [round(float(size) * 2.0 / 100.0, 6)
                    for size in (extent.x, extent.y, extent.z)]

    materials = set()
    for slot in mesh.get_editor_property("materials"):
        slot_name = str(slot.get_editor_property("material_slot_name") or "")
        interface = slot.get_editor_property("material_interface")
        name = slot_name or (interface.get_name() if interface else "")
        if name:
            materials.add(name)

    registry = unreal.AssetRegistryHelpers.get_asset_registry()
    try:
        anim_assets = registry.get_assets_by_class(
            unreal.TopLevelAssetPath("/Script/Engine", "AnimSequence"), True)
    except Exception:
        anim_assets = registry.get_assets_by_class("AnimSequence", True)
    skeleton_path = skeleton.get_path_name()
    clips = []
    paths_by_name = {}
    folder = animation_folder.rstrip("/") if animation_folder else None
    if animation_folder and not folder.startswith("/"):
        raise SystemExit(f"invalid animation folder: {animation_folder!r}")
    for asset_data in anim_assets:
        package_path = str(asset_data.package_path)
        if folder and package_path != folder and not package_path.startswith(folder + "/"):
            continue
        sequence = asset_data.get_asset()
        if sequence is None:
            continue
        sequence_skeleton = skeleton_of(sequence)
        if sequence_skeleton is None or sequence_skeleton.get_path_name() != skeleton_path:
            continue
        path = sequence.get_path_name()
        name = sequence.get_name()
        paths_by_name.setdefault(name, []).append(path)
        clips.append({"name": name,
                      "duration_seconds": round(float(sequence.get_play_length()), 6)})
    duplicates = {name: paths for name, paths in paths_by_name.items() if len(paths) > 1}
    if duplicates:
        raise SystemExit(f"ambiguous animation names: {duplicates}; select an animation folder")
    clips.sort(key=lambda clip: clip["name"])

    return {
        "asset_name": asset_name or mesh.get_name(),
        "units": "m",
        "bounding_box_meters": bounding_box,
        "materials": sorted(materials),
        "bones": bone_names(mesh, skeleton),
        "animation_clips": clips,
    }


def main():
    args = arguments()
    mesh_path, out_path = args[0], args[1]
    asset_name = args[2] if len(args) > 2 and args[2] else None
    animation_folder = args[3] if len(args) > 3 and args[3] else None
    manifest = build_manifest(mesh_path, asset_name, animation_folder)
    with open(out_path, "w", encoding="utf-8") as target:
        json.dump(manifest, target, indent=2)
        target.write("\n")
    unreal.log(f"wrote {out_path}: {manifest['asset_name']}, "
               f"{len(manifest['bones'])} bones, {len(manifest['animation_clips'])} clips")


if __name__ == "__main__":
    main()
