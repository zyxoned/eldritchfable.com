#!/usr/bin/env python3
"""Check an exported island scene manifest against the Unreal Charter budgets."""

import json
import math
import sys
from pathlib import Path


CHECKS = ("manifest", "player start", "camera marker", "directional light",
          "triangles", "texture memory", "point and spot lights", "movement mode")


def report(name, passed, detail):
    print(("PASS " if passed else "FAIL ") + name + ": " + detail)
    return passed


def count(value):
    return type(value) is int and value >= 0


def reject_constant(value):
    raise ValueError("invalid JSON constant " + value)


def check(path):
    try:
        with path.open(encoding="utf-8") as source:
            scene = json.load(source, parse_constant=reject_constant)
        if not isinstance(scene, dict):
            raise ValueError("manifest must be an object")
    except (OSError, UnicodeError, ValueError, RecursionError) as error:
        report(CHECKS[0], False, str(error))
        for name in CHECKS[1:]:
            report(name, False, "not checked because parsing failed")
        return False

    name = scene.get("scene_name")
    actors = scene.get("actor_counts")
    lights = scene.get("lights")
    manifest_ok = (isinstance(name, str) and bool(name.strip())
                   and isinstance(actors, dict)
                   and all(isinstance(key, str) and key.strip() and count(value)
                           for key, value in actors.items())
                   and isinstance(lights, dict) and count(lights.get("rect")))
    success = report(CHECKS[0], manifest_ok,
                     "scene name, actor counts and rect light count must be valid")
    lights = lights if isinstance(lights, dict) else {}
    success = report(CHECKS[1], scene.get("player_start") is True,
                     "player_start must be true") and success
    success = report(CHECKS[2], scene.get("camera_marker") is True,
                     "camera_marker must be true") and success
    directional = lights.get("directional")
    success = report(CHECKS[3], count(directional) and directional == 1,
                     "directional lights must equal 1") and success
    triangles = scene.get("total_triangles")
    success = report(CHECKS[4], count(triangles) and triangles <= 2_000_000,
                     "total_triangles must be a non-negative integer <= 2000000") and success
    texture = scene.get("texture_memory_mb")
    texture_ok = (type(texture) in (int, float)
                  and (type(texture) is int or math.isfinite(texture))
                  and 0 <= texture <= 512)
    success = report(CHECKS[5], texture_ok,
                     "texture_memory_mb must be a finite number between 0 and 512") and success
    point, spot = lights.get("point"), lights.get("spot")
    success = report(CHECKS[6], count(point) and count(spot) and point + spot <= 64,
                     "point and spot counts must be non-negative integers totaling <= 64") and success
    movement = scene.get("movement_mode")
    success = report(CHECKS[7], isinstance(movement, str)
                     and movement in ("walk", "run", "swim", "climb"),
                     "movement_mode must be walk, run, swim or climb") and success
    return success


def main():
    if len(sys.argv) != 2:
        print("Usage: python3 check_scene.py <scene-manifest.json>", file=sys.stderr)
        return 2
    return 0 if check(Path(sys.argv[1])) else 1


if __name__ == "__main__":
    sys.exit(main())
