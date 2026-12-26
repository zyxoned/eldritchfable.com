# Blender model acceptance gate

This offline workshop tool checks a glTF 2.0 source model before Art Direction
or World & Level Design reviews it. It does not deploy or alter a model.

```sh
python3 tools/blender-gate/check_model.py path/to/model.gltf
python3 tools/blender-gate/check_model.py path/to/model.glb
python3 -B -m unittest discover -s tools/blender-gate -p 'test_*.py'
```

The checker uses only the Python 3 standard library. It prints a PASS or FAIL
for each check, mesh statistics as INFO, and exits 0 only when all checks pass.
The tests include a passing synthetic fixture and a deliberately failing one.

## Acceptance checklist

| Check | Method |
| --- | --- |
| glTF 2.0 JSON and GLB container structure | Automated by `check_model.py` (basic structural checks only; see limitations below) |
| At least one mesh | Automated by `check_model.py` |
| `TEXCOORD_0` on every primitive | Automated by `check_model.py` |
| Non-blank name on every material | Automated by `check_model.py` |
| Images embedded or locally available | Automated by `check_model.py` |
| Triangle counts and scale (largest dimension > 0 and ≤ 100 m) | Automated by `check_model.py` |
| Visible mesh defects, topology, normals and silhouette | Manual review in Blender |
| UV overlap, seams and layout | Manual review in Blender |
| Texture quality, resolution, appearance and artistic fit | Manual review in Blender |
| Art Direction and World & Level Design acceptance | Manual review |

All declared images are checked, including unused ones. Embedded bufferView
images and base64 PNG/JPEG data URIs are accepted. External images must be
relative paths within the `.gltf` model's directory and exist as files; URLs,
paths escaping that directory, and external `.glb` images are rejected.

Triangle counts use index counts (or POSITION counts for non-indexed
primitives), including triangle strips and fans; non-triangle modes contribute
zero. Dimensions are the union of POSITION accessor min/max per mesh, in
glTF's meters. They are mesh-local: node transforms, skinning, morph targets,
instances and actual vertex data are not evaluated.

This is **not a complete glTF schema or binary-data validator**: it does not
verify all references, buffer contents, extensions, image decoding, or that
accessor bounds match vertices. It cannot detect mesh defects, UV overlap,
texture quality or visual/artistic suitability. A PASS is not a substitute for
a full glTF validator or the manual reviews above.
