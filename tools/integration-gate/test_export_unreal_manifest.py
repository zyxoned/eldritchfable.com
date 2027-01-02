import importlib.util
import pathlib
import sys
import types
import unittest
from unittest.mock import patch


class Asset:
    def __init__(self, path, skeleton=None):
        self.path = path
        self.skeleton = skeleton

    def get_path_name(self):
        return self.path

    def get_name(self):
        return self.path.rsplit(".", 1)[-1]

    def get_editor_property(self, name):
        return self.skeleton if name == "skeleton" else []

    def get_play_length(self):
        return 1.0

    def get_bounds(self):
        return types.SimpleNamespace(box_extent=types.SimpleNamespace(x=50, y=50, z=50))


class UnrealManifestTests(unittest.TestCase):
    def setUp(self):
        self.skeleton = Asset("/Game/Rig/Skeleton.Skeleton")
        self.mesh = Asset("/Game/Rig/Hero.Hero", self.skeleton)
        self.sequences = [Asset("/Game/Rig/Idle.Idle", self.skeleton),
                          Asset("/Game/Backup/Idle.Idle", self.skeleton),
                          Asset("/Game/RigExtra/Walk.Walk", self.skeleton)]
        registry = types.SimpleNamespace(
            get_assets_by_class=lambda *args: [
                types.SimpleNamespace(get_asset=lambda asset=asset: asset)
                for asset in self.sequences
            ])
        unreal = types.SimpleNamespace(
            SkeletalMesh=Asset, load_asset=lambda path: self.mesh,
            AssetRegistryHelpers=types.SimpleNamespace(get_asset_registry=lambda: registry),
            TopLevelAssetPath=lambda *args: args)
        path = pathlib.Path(__file__).with_name("export_unreal_manifest.py")
        spec = importlib.util.spec_from_file_location("unreal_manifest", path)
        self.exporter = importlib.util.module_from_spec(spec)
        with patch.dict(sys.modules, {"unreal": unreal}):
            spec.loader.exec_module(self.exporter)
        self.exporter.bone_names = lambda mesh, skeleton: ["root"]

    def test_duplicate_names_report_paths(self):
        with self.assertRaisesRegex(SystemExit, r"ambiguous animation names:.*Game/Rig/Idle.*Game/Backup/Idle"):
            self.exporter.build_manifest("/Game/Rig/Hero")

    def test_folder_limits_selection_at_path_boundaries(self):
        result = self.exporter.build_manifest("/Game/Rig/Hero", animation_folder="/Game/Rig/")
        self.assertEqual(result["animation_clips"], [{"name": "Idle", "duration_seconds": 1.0}])

    def test_folder_with_dot_is_not_truncated(self):
        self.sequences.append(Asset("/Game/Rig.V2/Idle.Idle", self.skeleton))
        result = self.exporter.build_manifest("/Game/Rig/Hero", animation_folder="/Game/Rig.V2")
        self.assertEqual(result["animation_clips"], [{"name": "Idle", "duration_seconds": 1.0}])


if __name__ == "__main__":
    unittest.main()
