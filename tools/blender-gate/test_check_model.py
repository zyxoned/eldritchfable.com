import base64
import copy
import json
import struct
import subprocess
import sys
import tempfile
import unittest
import zlib
from pathlib import Path


ROOT = Path(__file__).resolve().parent
CHECKER = ROOT / "check_model.py"
FIXTURES = ROOT / "fixtures"


class ModelGateTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.directory = Path(self.temp.name)
        self.model = json.loads((FIXTURES / "valid.gltf").read_text())

    def run_checker(self, path):
        return subprocess.run([sys.executable, "-B", str(CHECKER), str(path)],
                              text=True, capture_output=True, check=False)

    def run_model(self, model=None, suffix=".gltf"):
        path = self.directory / ("model" + suffix)
        data = json.dumps(self.model if model is None else model).encode()
        if suffix == ".glb":
            data += b" " * (-len(data) % 4)
            data = (struct.pack("<4sII", b"glTF", 2, 20 + len(data)) +
                    struct.pack("<II", len(data), 0x4E4F534A) + data)
        path.write_bytes(data)
        return self.run_checker(path)

    def test_fixtures_and_buffer_lengths(self):
        valid = self.run_checker(FIXTURES / "valid.gltf")
        broken = self.run_checker(FIXTURES / "broken.gltf")
        self.assertEqual(valid.returncode, 0, valid.stdout + valid.stderr)
        self.assertIn("1 triangles; dimensions 1 x 1 x 0 m", valid.stdout)
        self.assertEqual(broken.returncode, 1, broken.stdout + broken.stderr)
        self.assertIn("FAIL UV attributes", broken.stdout)
        self.assertIn("FAIL material names", broken.stdout)
        for path in FIXTURES.glob("*.gltf"):
            model = json.loads(path.read_text())
            for buffer in model["buffers"]:
                self.assertEqual(len(base64.b64decode(buffer["uri"].split(",")[1])),
                                 buffer["byteLength"])
        png = base64.b64decode(self.model["images"][0]["uri"].split(",")[1])
        self.assertEqual(png[:8], b"\x89PNG\r\n\x1a\n")
        offset = 8
        while offset < len(png):
            size = struct.unpack_from(">I", png, offset)[0]
            chunk = png[offset + 4:offset + 8 + size]
            crc = struct.unpack_from(">I", png, offset + 8 + size)[0]
            self.assertEqual(zlib.crc32(chunk), crc)
            if chunk[:4] == b"IDAT":
                self.assertEqual(len(zlib.decompress(chunk[4:])), 3)
            offset += size + 12

    def test_glb_and_corrupt_glb(self):
        valid = self.run_model(suffix=".glb")
        self.assertEqual(valid.returncode, 0, valid.stdout + valid.stderr)
        path = self.directory / "bad.glb"
        path.write_bytes(struct.pack("<4sII", b"glTF", 2, 100) + b"bad")
        result = self.run_checker(path)
        self.assertEqual(result.returncode, 1)
        self.assertIn("FAIL glTF 2.0 structure", result.stdout)
        self.assertNotIn("Traceback", result.stderr)
        path = self.directory / "model.glb"
        data = path.read_bytes()
        bin_chunk = struct.pack("<II4s", 4, 0x004E4942, b"data")
        unknown_chunk = struct.pack("<II4s", 4, 0x12345678, b"data")
        for extra in (bin_chunk + bin_chunk, unknown_chunk + bin_chunk):
            invalid = bytearray(data + extra)
            struct.pack_into("<I", invalid, 8, len(invalid))
            path.write_bytes(invalid)
            result = self.run_checker(path)
            self.assertEqual(result.returncode, 1, result.stdout)
            self.assertIn("FAIL glTF 2.0 structure", result.stdout)

    def test_images(self):
        image = self.model["images"][0]
        (self.directory / "texture.png").write_bytes(b"fixture")
        image["uri"] = "texture.png"
        self.assertEqual(self.run_model().returncode, 0)
        for uri in ("missing.png", "../outside.png", "https://example.com/image.png",
                    "//[bad", "%2e%2e/outside.png", "/etc/passwd"):
            with self.subTest(uri=uri):
                image["uri"] = uri
                result = self.run_model()
                self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
                self.assertIn("FAIL images", result.stdout)
                self.assertNotIn("Traceback", result.stderr)
        image["uri"] = "texture.png"
        self.assertIn("FAIL images", self.run_model(suffix=".glb").stdout)
        self.model["images"][0] = {"bufferView": 0, "mimeType": "image/png"}
        self.assertEqual(self.run_model(suffix=".glb").returncode, 0)
        self.model["images"][0]["bufferView"] = 99
        self.assertIn("FAIL images", self.run_model().stdout)

    def test_scale_boundaries_and_missing_bounds(self):
        position = self.model["accessors"][0]
        for size, expected in ((0, 1), (100, 0), (100.001, 1)):
            with self.subTest(size=size):
                position["max"] = [size, 0, 0]
                result = self.run_model()
                self.assertEqual(result.returncode, expected, result.stdout)
        del position["max"]
        self.assertIn("FAIL mesh scale", self.run_model().stdout)

    def test_multiple_primitives_and_modes(self):
        mesh = self.model["meshes"][0]
        second = copy.deepcopy(mesh["primitives"][0])
        del second["attributes"]["TEXCOORD_0"]
        mesh["primitives"].append(second)
        self.assertIn("primitive 1", self.run_model().stdout)
        mesh["primitives"] = [second]
        second["attributes"]["TEXCOORD_0"] = 1
        del second["indices"]
        second["mode"] = 5
        self.model["accessors"][0]["count"] = 4
        self.model["accessors"][1]["count"] = 4
        result = self.run_model()
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertIn("2 triangles", result.stdout)

    def test_invalid_inputs_fail_without_traceback(self):
        for content in (b"{}", b'{"asset":{"version":"1.0"}}',
                        b'{"asset":{"version":"2.0"},"meshes":[{}]}', b"{"):
            path = self.directory / "bad.gltf"
            path.write_bytes(content)
            result = self.run_checker(path)
            self.assertEqual(result.returncode, 1)
            self.assertIn("FAIL glTF 2.0 structure", result.stdout)
            self.assertNotIn("Traceback", result.stderr)
        self.model["meshes"] = []
        self.assertIn("FAIL meshes", self.run_model().stdout)


if __name__ == "__main__":
    unittest.main()
