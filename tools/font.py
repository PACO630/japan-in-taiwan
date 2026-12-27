#!/usr/bin/env python3
"""簡報字型：掃頁面和布景裡出現過的字，從思源黑體 Bold 取外框、把筆畫的角磨圓，做成只有這些字的 woff2（授權是 OFL，改名成 Sign）。
跑法：python3 tools/font.py ；文字有改就要重跑"""
import json, math, os, re, struct, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); WEB = os.path.abspath(os.path.join(HERE, "..")); SRC = os.path.expanduser("~/Library/Fonts/SourceHanSansTC-Bold.otf")
read = lambda f: open(os.path.join(WEB, f), encoding="utf-8").read()
text = re.sub(r"<head>.*?</head>|<!--.*?-->|<[^>]*>", " ", read("index.html"), flags=re.S) + "".join("".join(re.findall(r"'([^'\n]*)'", re.sub(r"(?m)(?<=[;{}\s])//[^\n]*$|/\*[\s\S]*?\*/", "", read("js/sets.js") + read("js/world.js")))))
chars = sorted({c for c in text if ord(c) > 32 and (ord(c) < 127 or ord(c) > 0x2000 or c in "·©")} | set(map(chr, range(33, 127))))
with tempfile.TemporaryDirectory() as t:
    open(t + "/c.txt", "w", encoding="utf-8").write("".join(chars)); subprocess.run(["swiftc", "-O", HERE + "/glyph.swift", "-o", t + "/g"], check=True); d = json.loads(subprocess.run([t + "/g", t + "/c.txt", SRC], check=True, capture_output=True, text=True).stdout)

def quads(p0, p1, p2, p3, out):
    """三次曲線換成二次曲線，誤差小於 0.4/1000 字高"""
    e = math.hypot(p3[0] - 3 * p2[0] + 3 * p1[0] - p0[0], p3[1] - 3 * p2[1] + 3 * p1[1] - p0[1]) * .0481
    if e < .4: out.append((((3 * p1[0] + 3 * p2[0] - p0[0] - p3[0]) / 4, (3 * p1[1] + 3 * p2[1] - p0[1] - p3[1]) / 4), p3)); return
    m = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); a, b, c = m(p0, p1), m(p1, p2), m(p2, p3); x, y = m(a, b), m(b, c); z = m(x, y); quads(p0, a, x, z, out); quads(z, y, c, p3, out)
def contours(path):
    cs, cur, pen = [], None, None
    for op in path:
        k, v = int(op[0]), op[1:]
        if k == 0: cur = [((v[0], v[1]), 1)]; cs.append(cur); pen = (v[0], v[1])
        elif k == 1: cur.append(((v[0], v[1]), 1)); pen = (v[0], v[1])
        elif k == 2: cur += [((v[0], v[1]), 0), ((v[2], v[3]), 1)]; pen = (v[2], v[3])
        elif k == 3:
            q = []; quads(pen, (v[0], v[1]), (v[2], v[3]), (v[4], v[5]), q)
            for c, e in q: cur += [(c, 0), (e, 1)]
            pen = (v[4], v[5])
    out = []
    for c in cs:
        c = [((round(x), round(y)), on) for (x, y), on in c]
        if len(c) > 1 and c[0][0] == c[-1][0] and c[0][1] and c[-1][1]: c.pop()
        c = [p for i, p in enumerate(c) if p != c[i - 1]]
        if len(c) > 2: out.append(c[::-1])          # TrueType 的外框方向和 CFF 相反
    return out
def glyph(cs):
    if not cs: return b"", (0, 0, 0, 0), 0
    pts = [p for c in cs for p in c]; xs = [p[0][0] for p in pts]; ys = [p[0][1] for p in pts]; box = (min(xs), min(ys), max(xs), max(ys)); ends = []; n = -1
    for c in cs: n += len(c); ends.append(n)
    fl, bx, by, lx, ly = bytearray(), bytearray(), bytearray(), 0, 0
    for (x, y), on in pts:
        f = on; dx, dy = x - lx, y - ly; lx, ly = x, y
        if dx == 0: f |= 16
        elif abs(dx) < 256: f |= 2 | (16 if dx > 0 else 0); bx.append(abs(dx))
        else: bx += struct.pack(">h", dx)
        if dy == 0: f |= 32
        elif abs(dy) < 256: f |= 4 | (32 if dy > 0 else 0); by.append(abs(dy))
        else: by += struct.pack(">h", dy)
        fl.append(f)
    b = struct.pack(">hhhhh", len(cs), *box) + b"".join(struct.pack(">H", e) for e in ends) + b"\0\0" + bytes(fl) + bytes(bx) + bytes(by); return b + b"\0" * (-len(b) % 4), box, len(pts)
G = sorted(d["glyphs"], key=lambda g: g["c"]); items = [(b"", (0, 0, 0, 0), 0, 0, 1000)]
for g in G: cs = contours(g["p"]); b, box, n = glyph(cs); items.append((b, box, n, len(cs), round(g["w"])))
N = len(items); glyf = b"".join(i[0] for i in items); off = [0]
for i in items: off.append(off[-1] + len(i[0]))
loca = b"".join(struct.pack(">I", o) for o in off); hmtx = b"".join(struct.pack(">Hh", i[4], i[1][0]) for i in items); full = [i for i in items if i[0]]; X0, Y0, X1, Y1 = min(i[1][0] for i in full), min(i[1][1] for i in full), max(i[1][2] for i in full), max(i[1][3] for i in full); A, D = 880, -120
seg = []
for k, g in enumerate(G):
    if seg and g["c"] == seg[-1][1] + 1: seg[-1][1] += 1
    else: seg.append([g["c"], g["c"], k + 1])
assert all(s[1] < 0xFFFF for s in seg); S = seg + [[0xFFFF, 0xFFFF, 0]]; n = len(S); r = 2 ** int(math.log2(n)) * 2
f4 = struct.pack(">HHHHHHH", 4, 16 + 8 * n, 0, n * 2, r, int(math.log2(r // 2)), n * 2 - r) + b"".join(struct.pack(">H", s[1]) for s in S) + b"\0\0" + b"".join(struct.pack(">H", s[0]) for s in S) + b"".join(struct.pack(">H", (s[2] - s[0]) & 0xFFFF if s[2] else 1) for s in S) + b"\0\0" * n
cmap = struct.pack(">HHHHI", 0, 1, 3, 1, 12) + f4
def names(rows):
    h, body = b"", b""
    for i, s in rows: u = s.encode("utf-16-be"); h += struct.pack(">HHHHHH", 3, 1, 0x409, i, len(u), len(body)); body += u
    return struct.pack(">HHH", 0, len(rows), 6 + len(h)) + h + body
T = {
 "OS/2": struct.pack(">HhHHHhhhhhhhhhhh10sIIII4sHHHhhhHHIIhhHHH", 4, 960, 700, 5, 0, 650, 600, 0, 75, 650, 600, 0, 350, 50, 325, 0, bytes([2, 11, 8, 0, 0, 0, 0, 0, 0, 0]), 0x8, 0x08000000, 0, 0, b"SIGN", 0x20, min(g["c"] for g in G), max(g["c"] for g in G), A, D, 0, 1160, 288, 1 << 20, 0, 548, 740, 0, 32, 1),
 "cmap": cmap, "glyf": glyf, "head": struct.pack(">IIIIHHQQhhhhHHhhh", 0x10000, 0x10000, 0, 0x5F0F3CF5, 3, 1000, 3800000000, 3800000000, X0, Y0, X1, Y1, 1, 8, 2, 1, 0),
 "hhea": struct.pack(">IhhhHhhhhhhhhhhhH", 0x10000, 1160, -288, 0, max(i[4] for i in items), X0, 0, X1, 1, 0, 0, 0, 0, 0, 0, 0, N), "hmtx": hmtx, "loca": loca,
 "maxp": struct.pack(">IHHHHHHHHHHHHHH", 0x10000, N, max(i[2] for i in items), max(i[3] for i in items), 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0),
 "name": names([(0, "Copyright 2014-2021 Adobe (http://www.adobe.com/). Subset for the web, renamed."), (1, "Sign"), (2, "Bold"), (3, "Sign Bold subset"), (4, "Sign Bold"), (5, "Version 1.0"), (6, "Sign-Bold"), (13, "SIL Open Font License, Version 1.1"), (14, "https://openfontlicense.org")]),
 "post": struct.pack(">IIhhIIIII", 0x30000, 0, -100, 50, 0, 0, 0, 0, 0) }
csum = lambda b: sum(struct.unpack(f">{(len(b) + 3) // 4}I", b + b"\0" * (-len(b) % 4))) & 0xFFFFFFFF
tags = sorted(T); k = len(tags); e = 2 ** int(math.log2(k)); head = struct.pack(">IHHHH", 0x10000, k, e * 16, int(math.log2(e)), k * 16 - e * 16); o = 12 + 16 * k; dirs, body = b"", b""
for t in tags: b = T[t]; dirs += t.encode() + struct.pack(">III", csum(b), o + len(body), len(b)); body += b + b"\0" * (-len(b) % 4)
adj = (0xB1B0AFBA - csum(head + dirs + body)) & 0xFFFFFFFF; T["head"] = T["head"][:8] + struct.pack(">I", adj) + T["head"][12:]
# woff2：不做表格轉換，只用 brotli 壓（Node 內建）
KNOWN = "cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca".replace("cvt  ", "cvt- ").split(); b128 = lambda v: bytes((x | 128 if i else x) for i, x in reversed([(i, (v >> (7 * i)) & 127) for i in range(max(1, (v.bit_length() + 6) // 7))]))
order = [t for t in tags if t != "loca"]; order.insert(order.index("glyf") + 1, "loca"); td = b"".join(bytes([KNOWN.index(t) | (0xC0 if t in ("glyf", "loca") else 0)]) + b128(len(T[t])) for t in order); raw = b"".join(T[t] for t in order)
z = subprocess.run(["node", "-e", "const z=require('zlib'),b=[];process.stdin.on('data',d=>b.push(d)).on('end',()=>{const i=Buffer.concat(b);process.stdout.write(z.brotliCompressSync(i,{params:{[z.constants.BROTLI_PARAM_QUALITY]:11,[z.constants.BROTLI_PARAM_MODE]:2,[z.constants.BROTLI_PARAM_LGWIN]:22,[z.constants.BROTLI_PARAM_SIZE_HINT]:i.length}}))})"], input=raw, check=True, capture_output=True).stdout
total = 48 + len(td) + len(z); pad = -total % 4; sfnt = 12 + 16 * k + sum(len(T[t]) + (-len(T[t]) % 4) for t in tags)
out = struct.pack(">4sIIHHIIHHIIIII", b"wOF2", 0x10000, total + pad, k, 0, sfnt, len(z), 1, 0, 0, 0, 0, 0, 0) + td + z + b"\0" * pad
os.makedirs(WEB + "/fonts", exist_ok=True); open(WEB + "/fonts/sign.woff2", "wb").write(out); print(len(G), "個字，", round(len(out) / 1024, 1), "KB；", "".join(chars)[:400])
