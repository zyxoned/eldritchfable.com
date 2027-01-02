import importlib.util
import pathlib
import unittest

try:
    import bpy
except ImportError:
    bpy = None


@unittest.skipIf(bpy is None, "requires Blender")
class BlenderManifestTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        path = pathlib.Path(__file__).with_name("export_blender_manifest.py")
        spec = importlib.util.spec_from_file_location("blender_manifest", path)
        cls.exporter = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.exporter)

    def setUp(self):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        scene = bpy.context.scene
        scene.unit_settings.system = "METRIC"
        scene.render.fps = 15
        armature = bpy.data.objects.new("Armature", bpy.data.armatures.new("Rig"))
        scene.collection.objects.link(armature)
        mesh = bpy.data.meshes.new("Mesh")
        mesh.from_pydata([(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)], [], [(0, 1, 2, 3)])
        self.obj = bpy.data.objects.new("Mesh", mesh)
        scene.collection.objects.link(self.obj)
        self.obj.parent = armature
        for name in ("Cloth", "Metal"):
            mesh.materials.append(bpy.data.materials.new(name))
        modifier = self.obj.modifiers.new("Solidify", "SOLIDIFY")
        modifier.material_offset = 1
        modifier = self.obj.modifiers.new("Armature", "ARMATURE")
        modifier.object = armature
        self.armature = armature
        action = bpy.data.actions.new("Idle")
        curve = action.fcurves.new(data_path="location", index=0)
        curve.keyframe_points.insert(1, 0)
        curve.keyframe_points.insert(16, 1)
        bpy.data.actions.new("Unrelated")

    def test_selected_actions_and_elapsed_duration(self):
        manifest = self.exporter.build_manifest(action_names=["Idle"])
        self.assertEqual(manifest["animation_clips"], [{"name": "Idle", "duration_seconds": 1.0}])
        with self.assertRaisesRegex(SystemExit, "action not found"):
            self.exporter.selected_actions(["Missing"])
        with self.assertRaisesRegex(SystemExit, "duplicate"):
            self.exporter.selected_actions(["Idle", "Idle"])
        action = bpy.data.actions["Idle"]
        action.use_frame_range = True
        action.frame_start, action.frame_end = 10, 30
        self.assertEqual(self.exporter.clip_duration_seconds(action, 15), 1.333333)

    def test_evaluated_materials_and_missing_slots(self):
        mesh = bpy.data.meshes.new("Unmaterialed")
        mesh.from_pydata([(0, 0, 0), (1, 0, 0), (0, 1, 0)], [], [(0, 1, 2)])
        obj = bpy.data.objects.new("Unmaterialed", mesh)
        bpy.context.scene.collection.objects.link(obj)
        obj.parent = self.armature
        self.assertEqual(self.exporter.face_materials([self.obj, obj], True), ["Cloth", "Metal"])
        self.assertEqual(self.armature.data.pose_position, "POSE")
        self.assertEqual(self.exporter.face_materials([self.obj, obj], False), ["Cloth"])


if __name__ == "__main__":
    unittest.main(argv=[__file__])
