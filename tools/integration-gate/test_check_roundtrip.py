import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parent
CHECKER = ROOT / "check_roundtrip.py"
FIXTURES = ROOT / "fixtures"


class RoundtripGateTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.blender_path = Path(self.temp.name) / "blender.json"
        self.unreal_path = Path(self.temp.name) / "unreal.json"
        self.blender = json.loads((FIXTURES / "matching-blender.json").read_text())
        self.unreal = json.loads((FIXTURES / "matching-unreal.json").read_text())

    def run_checker(self, blender, unreal):
        return subprocess.run([sys.executable, "-B", str(CHECKER), str(blender), str(unreal)],
                              text=True, capture_output=True, check=False)

    def run_manifests(self):
        self.blender_path.write_text(json.dumps(self.blender))
        self.unreal_path.write_text(json.dumps(self.unreal))
        return self.run_checker(self.blender_path, self.unreal_path)

    def test_fixtures(self):
        valid = self.run_checker(FIXTURES / "matching-blender.json",
                                 FIXTURES / "matching-unreal.json")
        self.assertEqual(valid.returncode, 0, valid.stdout + valid.stderr)
        self.assertEqual(len(valid.stdout.splitlines()), 6)
        self.assertTrue(all(line.startswith("PASS ") for line in valid.stdout.splitlines()))
        broken = self.run_checker(FIXTURES / "mismatched-blender.json",
                                  FIXTURES / "mismatched-unreal.json")
        self.assertEqual(broken.returncode, 1, broken.stdout + broken.stderr)
        for label in ("bounding box", "materials", "bones", "animation clips"):
            self.assertIn("FAIL " + label, broken.stdout)

    def test_each_comparison(self):
        changes = (("asset_name", "Other", "asset name"),
                   ("units", "cm", "units"),
                   ("bounding_box_meters", [0.8, 0.5, 1.82], "bounding box"),
                   ("materials", ["Cloth"], "materials"),
                   ("bones", ["root"], "bones"),
                   ("animation_clips", [{"name": "Idle", "duration_seconds": 2.0}],
                    "animation clips"))
        for field, value, label in changes:
            with self.subTest(field=field):
                original = self.unreal[field]
                self.unreal[field] = value
                result = self.run_manifests()
                self.assertEqual(result.returncode, 1, result.stdout)
                self.assertIn("FAIL " + label, result.stdout)
                self.unreal[field] = original

    def test_tolerance_boundaries_and_zero(self):
        self.blender["bounding_box_meters"] = [100, 100, 0]
        self.unreal["bounding_box_meters"] = [101, 99, 0]
        self.blender["animation_clips"][0]["duration_seconds"] = 2
        self.unreal["animation_clips"][1]["duration_seconds"] = 2.05
        self.assertEqual(self.run_manifests().returncode, 0)
        self.unreal["bounding_box_meters"][0] = 101.001
        self.assertIn("FAIL bounding box", self.run_manifests().stdout)
        self.unreal["bounding_box_meters"] = [101, 99, 0.001]
        self.assertIn("FAIL bounding box", self.run_manifests().stdout)
        self.unreal["bounding_box_meters"] = [101, 99, 0]
        self.unreal["animation_clips"][1]["duration_seconds"] = 2.051
        self.assertIn("FAIL animation clips", self.run_manifests().stdout)

    def test_invalid_fields_on_either_side(self):
        invalid = (("asset_name", ""), ("units", None),
                   ("bounding_box_meters", [1, 2]), ("bounding_box_meters", [1, True, 3]),
                   ("bounding_box_meters", [1, -2, 3]), ("materials", ["A", "A"]),
                   ("materials", [[]]), ("bones", "root"),
                   ("animation_clips", [{"name": "Idle", "duration_seconds": float("nan")}]),
                   ("animation_clips", [{"name": "Idle", "duration_seconds": 1},
                                        {"name": "Idle", "duration_seconds": 1}]))
        for manifest in (self.blender, self.unreal):
            for field, value in invalid:
                with self.subTest(side=manifest is self.blender, field=field, value=value):
                    original = manifest[field]
                    manifest[field] = value
                    result = self.run_manifests()
                    self.assertEqual(result.returncode, 1, result.stdout)
                    self.assertTrue(all(line.startswith("FAIL ") for line in result.stdout.splitlines()))
                    self.assertNotIn("Traceback", result.stderr)
                    manifest[field] = original
            for field in list(manifest):
                with self.subTest(missing=field):
                    original = manifest.pop(field)
                    self.assertEqual(self.run_manifests().returncode, 1)
                    manifest[field] = original

    def test_invalid_files_and_usage(self):
        self.unreal_path.write_text(json.dumps(self.unreal))
        for content in ("{", "[]", '{"asset_name": NaN}'):
            with self.subTest(content=content):
                self.blender_path.write_text(content)
                result = self.run_checker(self.blender_path, self.unreal_path)
                self.assertEqual(result.returncode, 1)
                self.assertEqual(len(result.stdout.splitlines()), 6)
                self.assertNotIn("Traceback", result.stderr)
        self.assertEqual(self.run_checker(self.blender_path.parent / "missing.json",
                                          self.unreal_path).returncode, 1)
        result = subprocess.run([sys.executable, "-B", str(CHECKER)],
                                text=True, capture_output=True, check=False)
        self.assertEqual(result.returncode, 2)
        self.assertIn("Usage:", result.stderr)


if __name__ == "__main__":
    unittest.main()
