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

import argparse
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


def clip_duration_seconds(action, fps):
    start, end = (float(value) for value in action.frame_range)
    return round((end - start) / fps, 6)


def selected_actions(names):
    if names is None:
        return list(bpy.data.actions)
    if len(names) != len(set(names)):
        raise SystemExit("duplicate action names in selection")
    actions = []
    for name in names:
        action = bpy.data.actions.get(name)
        if action is None:
            raise SystemExit(f"action not found: {name!r}")
        actions.append(action)
    return actions


def measure_geometry(meshes, armature, apply_modifiers):
    used = set()
    mins = [float("inf")] * 3
    maxs = [float("-inf")] * 3
    depsgraph = bpy.context.evaluated_depsgraph_get()
    armatures = {armature.data}
    for obj in meshes:
        for modifier in obj.modifiers:
            if modifier.type == "ARMATURE" and modifier.object:
                armatures.add(modifier.object.data)
    poses = {data: data.pose_position for data in armatures}
    try:
        for data in armatures:
            data.pose_position = "REST"
        depsgraph.update()
        for obj in meshes:
            evaluated = obj.evaluated_get(depsgraph)
            if apply_modifiers:
                mesh = evaluated.to_mesh()
                slots = evaluated.material_slots
            else:
                mesh = obj.data
                slots = obj.material_slots
            try:
                for vertex in mesh.vertices:
                    world = evaluated.matrix_world @ vertex.co
                    for axis in range(3):
                        mins[axis] = min(mins[axis], world[axis])
                        maxs[axis] = max(maxs[axis], world[axis])
                for poly in mesh.polygons:
                    if 0 <= poly.material_index < len(slots):
                        material = slots[poly.material_index].material
                        if material:
                            used.add(material.name)
            finally:
                if apply_modifiers:
                    evaluated.to_mesh_clear()
    finally:
        for data, position in poses.items():
            data.pose_position = position
        depsgraph.update()
    if mins[0] == float("inf"):
        raise SystemExit("skinned meshes have no vertices")
    bounds = [round(maxs[axis] - mins[axis], 6) for axis in range(3)]
    return bounds, sorted(used)


def build_manifest(asset_name=None, action_names=None, apply_modifiers=True):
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
        for action in selected_actions(action_names)
    ]
    clips.sort(key=lambda clip: clip["name"])
    bounds, materials = measure_geometry(meshes, armature, apply_modifiers)
    return {
        "asset_name": asset_name or armature.name,
        "units": "m",
        "bounding_box_meters": bounds,
        "materials": materials,
        "bones": sorted(bone.name for bone in armature.data.bones),
        "animation_clips": clips,
    }


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output")
    parser.add_argument("asset_name", nargs="?")
    parser.add_argument("--action", action="append", dest="actions")
    parser.add_argument("--no-apply-modifiers", action="store_true")
    args = parser.parse_args(argv)
    manifest = build_manifest(args.asset_name, args.actions, not args.no_apply_modifiers)
    with open(args.output, "w", encoding="utf-8") as target:
        json.dump(manifest, target, indent=2)
        target.write("\n")
    print(f"wrote {args.output}: {manifest['asset_name']}, "
          f"{len(manifest['bones'])} bones, {len(manifest['animation_clips'])} clips")


if __name__ == "__main__":
    main()
