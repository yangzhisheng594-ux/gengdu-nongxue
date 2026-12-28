import struct, json, io, os
from PIL import Image

src = r"D:\zgy-build\fishpack\low\3D_Fish_Pack_LowPoly\models"
dst = r"E:\Migrated\User-Doubao\chats\2026-12-29\new-chat-16\nongxue-site\src-assets\models"
os.makedirs(dst, exist_ok=True)
names = ["06_koi", "09_largemouth_bass", "18_channel_catfish", "10_rainbow_trout"]

for n in names:
    b = open(os.path.join(src, n + ".glb"), "rb").read()
    off = 12
    jl, jt = struct.unpack("<I4s", b[off:off + 8])
    j = json.loads(b[off + 8:off + 8 + jl])
    boff = off + 8 + jl + 8
    prim = j["meshes"][0]["primitives"][0]
    attrs = prim["attributes"]

    def acc_data(i):
        a = j["accessors"][i]
        bv = j["bufferViews"][a["bufferView"]]
        ncomp = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
        fmt = {5126: "f", 5123: "H", 5125: "I", 5121: "B"}[a["componentType"]]
        sz = struct.calcsize(fmt) * ncomp
        s = boff + bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        raw = b[s:s + a["count"] * sz]
        return list(struct.iter_unpack("<" + fmt * ncomp, raw))

    pos = acc_data(attrs["POSITION"])
    nor = acc_data(attrs["NORMAL"])
    uv = acc_data(attrs["TEXCOORD_0"])
    idx = [x[0] for x in acc_data(prim["indices"])]
    used = sorted(set(idx))
    remap = {v: i for i, v in enumerate(used)}
    nidx = [remap[v] for v in idx]

    nb = bytearray()
    views = []
    accs = []

    def add_view(data, target=None):
        while len(nb) % 4:
            nb.append(0)
        d = {"buffer": 0, "byteOffset": len(nb), "byteLength": len(data)}
        if target:
            d["target"] = target
        views.append(d)
        nb.extend(data)
        return len(views) - 1

    pv = add_view(b"".join(struct.pack("<3f", *pos[i]) for i in used), 34962)
    nv = add_view(b"".join(struct.pack("<3f", *nor[i]) for i in used), 34962)
    uv_v = add_view(b"".join(struct.pack("<2f", *uv[i]) for i in used), 34962)
    use16 = len(used) < 65536
    iv = add_view(b"".join(struct.pack("<H" if use16 else "<I", i) for i in nidx), 34963)
    mn = [min(pos[i][k] for i in used) for k in range(3)]
    mx = [max(pos[i][k] for i in used) for k in range(3)]
    accs = [
        {"bufferView": pv, "componentType": 5126, "count": len(used), "type": "VEC3", "min": mn, "max": mx},
        {"bufferView": nv, "componentType": 5126, "count": len(used), "type": "VEC3"},
        {"bufferView": uv_v, "componentType": 5126, "count": len(used), "type": "VEC2"},
        {"bufferView": iv, "componentType": 5123 if use16 else 5125, "count": len(nidx), "type": "SCALAR"},
    ]
    newimgs = []
    for ii, img in enumerate(j["images"]):
        bv = j["bufferViews"][img["bufferView"]]
        data = b[boff + bv.get("byteOffset", 0):boff + bv.get("byteOffset", 0) + bv["byteLength"]]
        im = Image.open(io.BytesIO(data)).convert("RGB")
        bio = io.BytesIO()
        if ii == 0:
            im = im.resize((128, 128), Image.LANCZOS)
            im.save(bio, "JPEG", quality=82)
        else:
            im.save(bio, "JPEG", quality=87, optimize=True)
        v = add_view(bio.getvalue())
        newimgs.append({"mimeType": "image/jpeg", "bufferView": v})
    nj = {
        "asset": {"version": "2.0", "generator": "zgy-opt"},
        "scene": 0,
        "scenes": [{"nodes": [0]}],
        "nodes": [{"children": [1]}, {"children": [2]}, {"mesh": 0}],
        "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, "indices": 3, "material": 0}]}],
        "materials": j["materials"],
        "textures": j["textures"],
        "images": newimgs,
        "samplers": j.get("samplers", []),
        "accessors": accs,
        "bufferViews": views,
        "buffers": [{"byteLength": len(nb)}],
    }
    jb = json.dumps(nj, separators=(",", ":")).encode()
    jb += b" " * ((4 - len(jb) % 4) % 4)
    while len(nb) % 4:
        nb.append(0)
    out = (struct.pack("<4sII", b"glTF", 2, 12 + 8 + len(jb) + 8 + len(nb))
           + struct.pack("<I4s", len(jb), b"JSON") + jb
           + struct.pack("<I4s", len(nb), b"BIN\0") + bytes(nb))
    open(os.path.join(dst, n + ".glb"), "wb").write(out)
    print(n, "verts", len(used), "tris", len(nidx) // 3, "size", len(out) // 1024, "KB")
