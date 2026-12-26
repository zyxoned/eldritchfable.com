# Unreal island scene acceptance gate

This offline test checks an exported scene manifest before World & Level Design
builds on the island. It uses only the Python 3 standard library; it does not
open Unreal, alter a scene, access the network, or deploy anything.

```sh
python3 tools/unreal-gate/check_scene.py path/to/scene-manifest.json
python3 -B -m unittest discover -s tools/unreal-gate -p 'test_*.py'
```

The checker prints one PASS/FAIL line per check. It exits 0 if all pass, 1
for an invalid manifest or failed check, and 2 for incorrect command usage.

## Acceptance checklist

| Unreal Charter standard | Method |
| --- | --- |
| A named scene with valid actor and rect-light counts | Automated by `check_scene.py` (via manifest) |
| Player start exists | Automated by `check_scene.py` (via manifest) |
| Camera rig or cinematic camera marker exists | Automated by `check_scene.py` (via manifest) |
| Exactly one directional light | Automated by `check_scene.py` (via manifest) |
| Total triangles ≤ 2,000,000 | Automated by `check_scene.py` (via manifest) |
| Total texture memory ≤ 512 MB | Automated by `check_scene.py` (via manifest) |
| Point and spot lights total ≤ 64 | Automated by `check_scene.py` (via manifest) |
| Movement mode is walk, run, swim or climb | Automated by `check_scene.py` (via manifest) |
| Movement feel and responsiveness | Manual review in-engine |
| Camera framing and collision behavior | Manual review in-engine |
| Lighting mood and readability | Manual review in-engine |

The script does **not** automate the manual items, measure runtime
performance, inspect the actual Unreal scene, or verify that exported counts
and markers reflect it. A script PASS alone is not scene acceptance: verify the
export and complete the in-engine reviews.

## Manifest format

Export one UTF-8 JSON object, for example:

```json
{
  "scene_name": "Starting Island",
  "actor_counts": {"StaticMeshActor": 24, "PlayerStart": 1, "CameraRig": 1},
  "total_triangles": 1250000,
  "texture_memory_mb": 384,
  "lights": {"directional": 1, "point": 20, "spot": 12, "rect": 2},
  "player_start": true,
  "camera_marker": true,
  "movement_mode": "walk"
}
```

All fields are required. `scene_name` and actor class names must be non-blank
strings; `actor_counts` maps class names to non-negative integer counts (an
empty object is allowed). All four light counts and `total_triangles` are
non-negative integers. `texture_memory_mb` is a non-negative finite number in
MB. `player_start` and `camera_marker` are booleans; `camera_marker` represents
either a camera rig or a cinematic camera marker. `movement_mode` is
case-sensitive. The marker booleans are explicit exported assertions and are
not inferred from actor class names.
