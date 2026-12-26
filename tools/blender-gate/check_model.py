#!/usr/bin/env python3
"""A small, offline acceptance gate for glTF source models."""

import base64
import binascii
import json
import math
import struct
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit


def load_model(path):
    data = path.read_bytes()
    if path.suffix.lower() == ".glb":
        if len(data) < 20:
            raise ValueError("truncated GLB header or JSON chunk")
        magic, version, length = struct.unpack_from("<4sII", data)
        if magic != b"glTF" or version != 2 or length != len(data):
            raise ValueError("invalid GLB 2.0 header or length")
        offset, chunks = 12, []
        while offset < length:
            if offset + 8 > length:
                raise ValueError("truncated GLB chunk header")
            size, kind = struct.unpack_from("<II", data, offset)
            offset += 8
            if size % 4 or offset + size > length:
                raise ValueError("invalid GLB chunk length")
            chunks.append((kind, data[offset:offset + size]))
            offset += size
        if not chunks or chunks[0][0] != 0x4E4F534A:
            raise ValueError("GLB must start with a JSON chunk")
        if sum(kind == 0x4E4F534A for kind, _ in chunks) != 1:
            raise ValueError("GLB must have exactly one JSON chunk")
        bin_chunks = [i for i, (kind, _) in enumerate(chunks) if kind == 0x004E4942]
        if len(bin_chunks) > 1 or (bin_chunks and bin_chunks[0] != 1):
            raise ValueError("GLB may have one BIN chunk immediately after JSON")
        data = chunks[0][1]
    elif path.suffix.lower() != ".gltf":
        raise ValueError("expected a .gltf or .glb file")
    model = json.loads(data.decode("utf-8"), parse_constant=lambda value: (_ for _ in ()).throw(
        ValueError("invalid JSON number: " + value)))
    if not isinstance(model, dict) or not isinstance(model.get("asset"), dict):
        raise ValueError("missing glTF asset object")
    if model["asset"].get("version") != "2.0":
        raise ValueError("asset.version must be 2.0")
    for key in ("meshes", "materials", "images", "accessors", "bufferViews", "buffers"):
        if key in model and (not isinstance(model[key], list) or
                             any(not isinstance(item, dict) for item in model[key])):
            raise ValueError(key + " must be an array of objects")
    for mesh in model.get("meshes", []):
        primitives = mesh.get("primitives")
        if not isinstance(primitives, list) or not primitives or any(
                not isinstance(p, dict) or not isinstance(p.get("attributes"), dict)
                for p in primitives):
            raise ValueError("each mesh must contain primitives with attributes")
    return model


def index_item(items, index):
    if type(index) is not int or index < 0 or index >= len(items):
        raise ValueError("invalid accessor index")
    return items[index]


def accessor_count(accessors, index):
    accessor = index_item(accessors, index)
    count = accessor.get("count")
    if type(count) is not int or count < 1:
        raise ValueError("invalid accessor count")
    return accessor, count


def mesh_statistics(mesh, accessors):
    triangles = 0
    bounds = []
    for primitive in mesh["primitives"]:
        attributes = primitive["attributes"]
        position, vertices = accessor_count(accessors, attributes.get("POSITION"))
        if position.get("type") != "VEC3" or position.get("componentType") != 5126:
            raise ValueError("POSITION must use a float VEC3 accessor")
        low, high = position.get("min"), position.get("max")
        if not isinstance(low, list) or not isinstance(high, list) or len(low) != 3 or len(high) != 3:
            raise ValueError("POSITION accessor needs three-component min/max")
        if any(type(n) not in (int, float) or
               (isinstance(n, float) and not math.isfinite(n)) for n in low + high):
            raise ValueError("POSITION bounds must be finite numbers")
        if any(a > b for a, b in zip(low, high)):
            raise ValueError("POSITION min exceeds max")
        bounds.append((low, high))
        count = vertices
        if "indices" in primitive:
            indices, count = accessor_count(accessors, primitive["indices"])
            if indices.get("type") != "SCALAR" or indices.get("componentType") not in (5121, 5123, 5125):
                raise ValueError("indices must use an unsigned scalar accessor")
        mode = primitive.get("mode", 4)
        if type(mode) is not int or mode not in range(7):
            raise ValueError("invalid primitive mode")
        if mode == 4:
            if count % 3:
                raise ValueError("triangle-list element count is not divisible by three")
            triangles += count // 3
        elif mode in (5, 6):
            triangles += max(0, count - 2)
    dimensions = [max(high[i] for _, high in bounds) - min(low[i] for low, _ in bounds)
                  for i in range(3)]
    return triangles, dimensions


def image_ok(image, path, model):
    if "bufferView" in image:
        view = image["bufferView"]
        return (type(view) is int and 0 <= view < len(model.get("bufferViews", []))
                and "uri" not in image and image.get("mimeType") in ("image/png", "image/jpeg"))
    uri = image.get("uri")
    if not isinstance(uri, str) or not uri:
        return False
    if uri.startswith("data:"):
        try:
            header, payload = uri.split(",", 1)
            if header not in ("data:image/png;base64", "data:image/jpeg;base64"):
                return False
            return bool(base64.b64decode(payload, validate=True))
        except (ValueError, binascii.Error):
            return False
    if path.suffix.lower() != ".gltf":
        return False
    try:
        parsed = urlsplit(uri)
        if parsed.scheme or parsed.netloc or parsed.query or parsed.fragment:
            return False
        name = unquote(parsed.path)
        if not name or "\\" in name or "\x00" in name:
            return False
        relative = Path(name)
        if relative.is_absolute() or ".." in relative.parts:
            return False
        root = path.resolve().parent
        target = (root / relative).resolve()
        return target.is_relative_to(root) and target.is_file()
    except (OSError, ValueError, UnicodeError, RuntimeError):
        return False


def report(name, errors):
    print(("FAIL" if errors else "PASS") + " " + name +
          (": " + "; ".join(errors) if errors else ""))
    return not errors


def check(path):
    names = ("glTF 2.0 structure", "meshes", "UV attributes", "material names",
             "images", "mesh scale")
    try:
        model = load_model(path)
    except (OSError, UnicodeError, ValueError, struct.error, RecursionError) as error:
        report(names[0], [str(error)])
        for name in names[1:]:
            report(name, ["not checked because parsing failed"])
        return False

    success = report(names[0], [])
    meshes = model.get("meshes", [])
    success = report(names[1], [] if meshes else ["no meshes"]) and success
    uv_errors, scale_errors = [], []
    accessors = model.get("accessors", [])
    for i, mesh in enumerate(meshes):
        label = "mesh {} ({})".format(i, mesh.get("name") or "unnamed")
        for j, primitive in enumerate(mesh["primitives"]):
            uv = primitive["attributes"].get("TEXCOORD_0")
            try:
                accessor, count = accessor_count(accessors, uv)
                if accessor.get("type") != "VEC2":
                    raise ValueError("TEXCOORD_0 must be VEC2")
                _, vertices = accessor_count(accessors, primitive["attributes"].get("POSITION"))
                if count != vertices:
                    raise ValueError("TEXCOORD_0 and POSITION counts differ")
            except ValueError as error:
                uv_errors.append("{} primitive {}: {}".format(label, j, error))
        try:
            triangles, dimensions = mesh_statistics(mesh, accessors)
            print("INFO {}: {} triangles; dimensions {:.6g} x {:.6g} x {:.6g} m".format(
                label, triangles, *dimensions))
            if not 0 < max(dimensions) <= 100:
                scale_errors.append("{}: largest dimension must be > 0 and <= 100 m".format(label))
        except (ValueError, OverflowError) as error:
            scale_errors.append("{}: {}".format(label, error))
    success = report(names[2], uv_errors) and success
    material_errors = ["material {} has no name".format(i)
                       for i, material in enumerate(model.get("materials", []))
                       if not isinstance(material.get("name"), str) or not material["name"].strip()]
    success = report(names[3], material_errors) and success
    image_errors = ["image {} is not embedded or a permitted existing file".format(i)
                    for i, image in enumerate(model.get("images", []))
                    if not image_ok(image, path, model)]
    success = report(names[4], image_errors) and success
    success = report(names[5], scale_errors) and success
    return success


def main():
    if len(sys.argv) != 2:
        print("Usage: python3 check_model.py <model.glb|model.gltf>", file=sys.stderr)
        return 2
    return 0 if check(Path(sys.argv[1])) else 1


if __name__ == "__main__":
    sys.exit(main())
