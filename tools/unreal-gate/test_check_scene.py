import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parent
CHECKER = ROOT / "check_scene.py"
FIXTURES = ROOT / "fixtures"


class SceneGateTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.path = Path(self.temp.name) / "scene.json"
        self.scene = json.loads((FIXTURES / "valid.json").read_text())

    def run_checker(self, path):
        return subprocess.run([sys.executable, "-B", str(CHECKER), str(path)],
                              text=True, capture_output=True, check=False)

    def run_scene(self):
        self.path.write_text(json.dumps(self.scene))
        return self.run_checker(self.path)

    def test_fixtures(self):
        valid = self.run_checker(FIXTURES / "valid.json")
        self.assertEqual(valid.returncode, 0, valid.stdout + valid.stderr)
        self.assertEqual(len(valid.stdout.splitlines()), 8)
        self.assertTrue(all(line.startswith("PASS ") for line in valid.stdout.splitlines()))
        broken = self.run_checker(FIXTURES / "over-budget.json")
        self.assertEqual(broken.returncode, 1, broken.stdout + broken.stderr)
        for label in ("triangles", "texture memory", "point and spot lights"):
            self.assertIn("FAIL " + label, broken.stdout)

    def test_budget_boundaries(self):
        self.scene["total_triangles"] = 2_000_000
        self.scene["texture_memory_mb"] = 512
        self.scene["lights"].update(point=32, spot=32)
        self.assertEqual(self.run_scene().returncode, 0)
        for field, value, label in (("total_triangles", 2_000_001, "triangles"),
                                    ("texture_memory_mb", 512.01, "texture memory")):
            with self.subTest(field=field):
                original = self.scene[field]
                self.scene[field] = value
                result = self.run_scene()
                self.assertEqual(result.returncode, 1)
                self.assertIn("FAIL " + label, result.stdout)
                self.scene[field] = original
        self.scene["lights"]["spot"] = 33
        self.assertIn("FAIL point and spot lights", self.run_scene().stdout)

    def test_required_markers_and_movement(self):
        for field, value, label in (("player_start", False, "player start"),
                                    ("camera_marker", False, "camera marker"),
                                    ("movement_mode", "fly", "movement mode")):
            with self.subTest(field=field):
                original = self.scene[field]
                self.scene[field] = value
                result = self.run_scene()
                self.assertEqual(result.returncode, 1)
                self.assertIn("FAIL " + label, result.stdout)
                self.scene[field] = original
        for mode in ("walk", "run", "swim", "climb"):
            self.scene["movement_mode"] = mode
            self.assertEqual(self.run_scene().returncode, 0)

    def test_invalid_types_and_missing_fields(self):
        for field, value, label in (("scene_name", "  ", "manifest"),
                                    ("actor_counts", {"Tree": -1}, "manifest"),
                                    ("actor_counts", [], "manifest"),
                                    ("total_triangles", True, "triangles"),
                                    ("total_triangles", -1, "triangles"),
                                    ("texture_memory_mb", -1, "texture memory"),
                                    ("texture_memory_mb", True, "texture memory"),
                                    ("player_start", 1, "player start"),
                                    ("camera_marker", "true", "camera marker"),
                                    ("movement_mode", [], "movement mode")):
            with self.subTest(field=field, value=value):
                original = self.scene[field]
                self.scene[field] = value
                result = self.run_scene()
                self.assertEqual(result.returncode, 1, result.stdout)
                self.assertIn("FAIL " + label, result.stdout)
                self.assertNotIn("Traceback", result.stderr)
                self.scene[field] = original
        for light, value, label in (("directional", 0, "directional light"),
                                    ("directional", 2, "directional light"),
                                    ("point", -1, "point and spot lights"),
                                    ("spot", True, "point and spot lights"),
                                    ("rect", None, "manifest")):
            with self.subTest(light=light):
                original = self.scene["lights"][light]
                self.scene["lights"][light] = value
                result = self.run_scene()
                self.assertEqual(result.returncode, 1, result.stdout)
                self.assertIn("FAIL " + label, result.stdout)
                self.scene["lights"][light] = original
        for field in list(self.scene):
            with self.subTest(missing=field):
                value = self.scene.pop(field)
                self.assertEqual(self.run_scene().returncode, 1)
                self.scene[field] = value
        for light in list(self.scene["lights"]):
            with self.subTest(missing_light=light):
                value = self.scene["lights"].pop(light)
                self.assertEqual(self.run_scene().returncode, 1)
                self.scene["lights"][light] = value

    def test_invalid_input_and_usage(self):
        for content in ("{", "[]", '{"texture_memory_mb": NaN}', '{"texture_memory_mb": Infinity}'):
            with self.subTest(content=content):
                self.path.write_text(content)
                result = self.run_checker(self.path)
                self.assertEqual(result.returncode, 1)
                self.assertEqual(len(result.stdout.splitlines()), 8)
                self.assertIn("FAIL manifest", result.stdout)
                self.assertNotIn("Traceback", result.stderr)
        result = self.run_checker(self.path.parent / "missing.json")
        self.assertEqual(result.returncode, 1)
        self.assertNotIn("Traceback", result.stderr)
        result = subprocess.run([sys.executable, "-B", str(CHECKER)],
                                text=True, capture_output=True, check=False)
        self.assertEqual(result.returncode, 2)
        self.assertIn("Usage:", result.stderr)


if __name__ == "__main__":
    unittest.main()
