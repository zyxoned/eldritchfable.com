#!/usr/bin/env python3
"""Compare Blender and Unreal manifests for a rigged round-trip."""

import json
import math
import sys
from decimal import Decimal
from pathlib import Path


CHECKS = ("asset name", "units", "bounding box", "materials", "bones", "animation clips")


def report(name, passed, detail):
    print(("PASS " if passed else "FAIL ") + name + ": " + detail)
    return passed


def name(value):
    return isinstance(value, str) and bool(value.strip())


def number(value):
    if type(value) not in (int, float):
        return False
    try:
        return math.isfinite(value) and value >= 0
    except OverflowError:
        return False


def names(value):
    return (isinstance(value, list) and all(name(item) for item in value)
            and len(value) == len(set(value)))


def load_manifest(path):
    with path.open(encoding="utf-8") as source:
        data = json.load(source)
    if not isinstance(data, dict):
        raise ValueError("manifest must be an object")
    if not name(data.get("asset_name")) or not name(data.get("units")):
        raise ValueError("asset_name and units must be non-blank strings")
    dimensions = data.get("bounding_box_meters")
    if (not isinstance(dimensions, list) or len(dimensions) != 3
            or not all(number(value) for value in dimensions)):
        raise ValueError("bounding_box_meters must contain three finite non-negative numbers")
    if not names(data.get("materials")) or not names(data.get("bones")):
        raise ValueError("materials and bones must be lists of unique non-blank names")
    clips = data.get("animation_clips")
    if (not isinstance(clips, list)
            or not all(isinstance(clip, dict) and name(clip.get("name"))
                       and number(clip.get("duration_seconds")) for clip in clips)
            or len({clip["name"] for clip in clips}) != len(clips)):
        raise ValueError("animation_clips must contain uniquely named clips with finite non-negative durations")
    return data


def decimal(value):
    return Decimal(str(value))


def check(blender_path, unreal_path):
    try:
        blender = load_manifest(blender_path)
        unreal = load_manifest(unreal_path)
    except (OSError, UnicodeError, ValueError, RecursionError) as error:
        for label in CHECKS:
            report(label, False, "invalid manifest: " + str(error))
        return False

    success = report(CHECKS[0], blender["asset_name"] == unreal["asset_name"],
                     "asset names must match")
    success = report(CHECKS[1], blender["units"] == unreal["units"],
                     "units must match") and success

    axes = []
    for axis, source, target in zip("xyz", blender["bounding_box_meters"],
                                    unreal["bounding_box_meters"]):
        source, target = decimal(source), decimal(target)
        if abs(source - target) > source * Decimal("0.01"):
            axes.append(axis)
    success = report(CHECKS[2], not axes,
                     "within 1% per axis" if not axes else "mismatched axes: " + ", ".join(axes)) and success

    for label, field in ((CHECKS[3], "materials"), (CHECKS[4], "bones")):
        missing = sorted(set(blender[field]) - set(unreal[field]))
        added = sorted(set(unreal[field]) - set(blender[field]))
        success = report(label, not missing and not added,
                         f"missing in Unreal: {missing}; added in Unreal: {added}") and success

    source_clips = {clip["name"]: decimal(clip["duration_seconds"])
                    for clip in blender["animation_clips"]}
    target_clips = {clip["name"]: decimal(clip["duration_seconds"])
                    for clip in unreal["animation_clips"]}
    missing = sorted(source_clips.keys() - target_clips.keys())
    added = sorted(target_clips.keys() - source_clips.keys())
    durations = sorted(clip for clip in source_clips.keys() & target_clips.keys()
                       if abs(source_clips[clip] - target_clips[clip]) > Decimal("0.05"))
    success = report(CHECKS[5], not missing and not added and not durations,
                     f"missing in Unreal: {missing}; added in Unreal: {added}; "
                     f"duration differs by over 0.05 s: {durations}") and success
    return success


def main():
    if len(sys.argv) != 3:
        print("Usage: python3 check_roundtrip.py <blender-manifest.json> <unreal-manifest.json>",
              file=sys.stderr)
        return 2
    return 0 if check(Path(sys.argv[1]), Path(sys.argv[2])) else 1


if __name__ == "__main__":
    sys.exit(main())
