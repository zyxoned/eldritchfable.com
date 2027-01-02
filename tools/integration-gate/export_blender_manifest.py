#!/usr/bin/env python3
"""Generate an integration-gate rig manifest from the Blender side.

Run inside Blender (the ``bpy`` module is provided by Blender itself; the
rest is the standard library):

    blender -b asset.blend -P export_blender_manifest.py -- OUTPUT.json [ASSET_NAME]

The manifest is written in the exact format ``check_roundtrip.py`` reads.
Everything in it is measured from the Blender scene itself:

- the sole armature in the scene (or the armature named ASSET_NAME),
- the mesh objects skinned to that armature (parented to it, or carrying an
  Armature modifier that targets it),
- the world-space rest-pose bounding box of those meshes, in meters,
- their material slot names, the armature's bone names, and the file's
  animation actions with durations in seconds.

Protocol requirements (see this folder's README): one rig per .blend file,
scene units metric with unit scale 1, object transforms applied. The helper
refuses to guess: it exits with an error when the scene is not metric at
unit scale 1, when there is not exactly one candidate armature, or when no
skinned mesh is found.
"""

import json
import sys

import bpy


def find_armature(asset_name):
    armatures = [obj for obj in bpy.data.objects if obj.type == "ARMATURE"]
    if asset_name:
        for obj in armatures:
            if obj.name == asset_name:
                return obj
    if len(armatures) != 1:
        raise SystemExit(
            "expected exactly one armature in the scene, found "
            f"{len(armatures)}; pass ASSET_NAME to choose one")
    return armatures[0]


def skinned_meshes(armature):
    meshes = []
    for obj in bpy.data.objects:
        if obj.type != "MESH":
            continue
        if obj.parent == armature:
            meshes.append(obj)
            continue
        for modifier in obj.modifiers:
            if modifier.type == "ARMATURE" and modifier.object == armature:
                meshes.append(obj)
                break
    return meshes


def bounding_box_meters(meshes):
    from mathutils import Vector

    mins = [float("inf")] * 3
    maxs = [float("-inf")] * 3
    for obj in meshes:
        for corner in obj.bound_box:
            world = obj.matrix_world @ Vector(corner)
            for axis in range(3):
                mins[axis] = min(mins[axis], world[axis])
                maxs[axis] = max(maxs[axis], world[axis])
    return [round(maxs[axis] - mins[axis], 6) for axis in range(3)]


def clip_duration_seconds(action, fps):
    start, end = (float(value) for value in action.frame_range)
    span = end - start
    if abs(start - round(start)) < 1e-4 and abs(end - round(end)) < 1e-4:
        # Keyed on whole frames: the clip spans span + 1 frames.
        return round((span + 1.0) / fps, 6)
    return round(span / fps, 6)


def build_manifest(asset_name=None):
    scene = bpy.context.scene
    unit = scene.unit_settings
    if unit.system != "METRIC" or abs(unit.scale_length - 1.0) > 1e-9:
        raise SystemExit(
            "scene must be metric with unit scale 1 (README protocol step 1); "
            f"found system={unit.system!r} scale_length={unit.scale_length!r}")
    armature = find_armature(asset_name)
    meshes = skinned_meshes(armature)
    if not meshes:
        raise SystemExit(f"no skinned meshes found for armature {armature.name!r}")
    fps = scene.render.fps / scene.render.fps_base
    clips = [
        {"name": action.name,
         "duration_seconds": clip_duration_seconds(action, fps)}
        for action in bpy.data.actions
    ]
    clips.sort(key=lambda clip: clip["name"])
    # Materials actually assigned to faces. An unused slot is not part of the
    # exported asset (Unreal imports slots for assigned materials only), so
    # listing it here would report a material the round trip never carries.
    used_materials = set()
    for obj in meshes:
        for poly in obj.data.polygons:
            slot = obj.material_slots[poly.material_index]
            if slot.material:
                used_materials.add(slot.material.name)
    return {
        "asset_name": asset_name or armature.name,
        "units": "m",
        "bounding_box_meters": bounding_box_meters(meshes),
        "materials": sorted(used_materials),
        "bones": sorted(bone.name for bone in armature.data.bones),
        "animation_clips": clips,
    }


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if not argv:
        raise SystemExit(__doc__)
    manifest = build_manifest(argv[1] if len(argv) > 1 else None)
    with open(argv[0], "w", encoding="utf-8") as target:
        json.dump(manifest, target, indent=2)
        target.write("\n")
    print(f"wrote {argv[0]}: {manifest['asset_name']}, "
          f"{len(manifest['bones'])} bones, {len(manifest['animation_clips'])} clips")


if __name__ == "__main__":
    main()
