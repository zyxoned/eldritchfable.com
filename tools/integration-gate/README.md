# Rigged round-trip integration gate

This offline gate compares two human-supplied manifests for the same rigged
asset. It uses only Python 3's standard library; it does not open Blender or
Unreal, access the network, or deploy anything.

## Protocol

1. In Blender, prepare a small rigged test asset with applied object transforms,
   named materials and bones, skin weights, and at least an idle and a walking
   animation. Set the scene to metric, unit scale 1. Record the asset's rest-pose
   axis-aligned bounding-box dimensions in meters, material and bone names, and
   clip durations in seconds.
2. Select the mesh and armature and export FBX: **Selected Objects**, mesh and
   armature only, scale 1, forward **-Y**, up **Z**; enable **Apply Unit** and
   animation baking (include the intended actions), disable **Add Leaf Bones**.
   Record Blender and FBX exporter versions and any other non-default settings
   with the test evidence.
3. Import the FBX into Unreal as a **Skeletal Mesh**, with import uniform scale
   1, **Import Mesh**, **Import Animations**, and **Convert Scene** enabled.
   Preserve material slots and bone names; record the Unreal version and any
   other non-default import settings. Open the mesh and each animation in-engine.
4. Create two UTF-8 JSON manifests in the format below from the Blender asset
   and the imported Unreal asset, respectively. Measure the same rest-pose
   bounds in the same X/Y/Z axis order; convert Unreal centimeters to meters
   (divide by 100) and express durations in seconds. Use `m` for both units.
   Gather actual imported names and durations, not copies of the source values.
   Manifest extraction is manual; this tool does not generate them.
5. Run the comparison and retain its output, manifests, asset, settings and
   manual-review notes together:

   ```sh
   python3 tools/integration-gate/check_roundtrip.py blender.json unreal.json
   python3 -B -m unittest discover -s tools/integration-gate -p 'test_*.py'
   ```

The checker prints one PASS/FAIL line per comparison. Exit 0 means all
comparisons pass; 1 means an invalid manifest or failed comparison; 2 means
incorrect usage. This is a Blender-to-Unreal handoff test, not an automated
Unreal-to-Blender re-export.

## Acceptance checklist

| Integration item | Method |
| --- | --- |
| Same asset name and units | Automated by `check_roundtrip.py` (via manifests) |
| Scale and bounds | Automated by `check_roundtrip.py` (via manifests) |
| Material names | Automated by `check_roundtrip.py` (via manifests) |
| Rig bone names | Automated by `check_roundtrip.py` (via manifests) |
| Animation clip names and durations | Automated by `check_roundtrip.py` (via manifests) |
| Skin deformation quality across the animations | Manual review in Blender and Unreal |
| Weight painting and influences | Manual review in Blender and Unreal |
| In-engine appearance, material assignment and shading | Manual review in Unreal |

The script does **not** inspect the actual asset, verify manifest accuracy,
compare bone hierarchy, transforms, weights, animation curves or material
properties, or automate visual reviews. Identical name sets do not establish
slot order or assignments. A PASS is not acceptance without trustworthy
measurements and the manual reviews.

## Manifest format

Both files use the same required fields:

```json
{
  "asset_name": "Roundtrip Hero",
  "units": "m",
  "bounding_box_meters": [0.8, 0.5, 1.8],
  "materials": ["Cloth", "Metal"],
  "bones": ["root", "spine", "arm.L", "arm.R"],
  "animation_clips": [
    {"name": "Idle", "duration_seconds": 2.0},
    {"name": "Walk", "duration_seconds": 1.0}
  ]
}
```

Names and units are non-blank, case-sensitive strings. Materials and bones are
lists of unique names; clips are a list of objects with unique names and finite,
non-negative numeric durations. Empty lists are valid, but do not prove that a
rig, material or animation exists. Dimensions are three finite, non-negative
numbers in meters. Per axis, the Unreal value may differ by at most 1% of the
Blender value, inclusive; a zero Blender dimension must remain zero. Clip
durations may differ by at most 0.05 seconds, inclusive. Ordering of name lists
and clips does not matter.
