// 小工具：數學、雜訊、用程式捏模型
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const ramp = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ramp(x - i, 0, 1), v = ramp(y - j, 0, 1); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
const random = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix: (a, b, t) => a.map((v, i) => lerp(v, b[i], t)),
};
/** 4×4 矩陣，直的一欄一欄放（跟 WebGL、CSS matrix3d 一樣） */
const M = {
  id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  all: (...m) => m.reduce(M.mul),
  t: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], s: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  rx: a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
  ry: a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
  rz: a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
  pt: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]],
  dir: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]],
  persp(f, asp, n, r) { const t = 1 / Math.tan(f / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]; },
  ortho: (r, n, f) => [1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1],
  look(e, at, up = [0, 1, 0]) { const z = V.norm(V.sub(e, at)), x = V.norm(V.cross(up, z)), y = V.cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]; },
  /** 只有旋轉和位移的矩陣求反 */
  rigid(m) { const e = [m[12], m[13], m[14]]; return [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, -V.dot([m[0], m[1], m[2]], e), -V.dot([m[4], m[5], m[6]], e), -V.dot([m[8], m[9], m[10]], e), 1]; },
};

const HEX = new Map(), rgb = c => { let v = HEX.get(c); if (!v) { const n = parseInt(c.slice(1), 16); v = [n >> 16, n >> 8 & 255, n & 255]; HEX.set(c, v); } return v; };
/** 顏色：'#rrggbb'，或 ['#rrggbb', 晚上會亮多少] */
const paint = c => typeof c === 'string' ? [...rgb(c), 255] : c.length === 2 ? [...rgb(c[0]), 255 - Math.round(c[1] * 255)] : c;
const shade = (c, k) => { const [r, g, b] = rgb(c), f = v => clamp(Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)), 0, 255).toString(16).padStart(2, '0'); return '#' + f(r) + f(g) + f(b); };

class Mesh {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = M.id(); }
  /** 在某個座標系裡面捏 */
  in(m, fn) { const old = this.m; this.m = M.mul(old, m); fn(this); this.m = old; return this; }
  at(x, y, z, fn, ry = 0, k = 1) { return this.in(M.all(M.t(x, y, z), M.ry(ry), M.s(k)), fn); }
  vert(p, n, c) { const a = M.pt(this.m, p), b = V.norm(M.dir(this.m, n)); this.p.push(a[0], a[1], a[2]); this.n.push(b[0], b[1], b[2]); this.c.push(c[0], c[1], c[2], c[3]); }
  tri(a, b, c, col, na, nb, nc) { const k = paint(col); if (!na) na = nb = nc = V.cross(V.sub(b, a), V.sub(c, a)); this.vert(a, na, k); this.vert(b, nb, k); this.vert(c, nc, k); }
  quad(a, b, c, d, col, na, nb, nc, nd) { if (na) { this.tri(a, b, c, col, na, nb, nc); this.tri(a, c, d, col, na, nc, nd); } else { const n = V.cross(V.sub(c, a), V.sub(d, b)); this.tri(a, b, c, col, n, n, n); this.tri(a, c, d, col, n, n, n); } }
  /** 方塊：x、z 是中心，y 是底 */
  box(x, y, z, w, h, d, c, top) {
    const a = x - w / 2, b = x + w / 2, e = y + h, f = z - d / 2, g = z + d / 2, t = top || c;
    this.quad([a, y, g], [b, y, g], [b, e, g], [a, e, g], c); this.quad([b, y, f], [a, y, f], [a, e, f], [b, e, f], c); this.quad([b, y, g], [b, y, f], [b, e, f], [b, e, g], c); this.quad([a, y, f], [a, y, g], [a, e, g], [a, e, f], c); this.quad([a, e, g], [b, e, g], [b, e, f], [a, e, f], t); this.quad([a, y, f], [b, y, f], [b, y, g], [a, y, g], c); return this;
  }
  /** 圓的一圈往上疊：pts = [[半徑, 高], …] */
  lathe(x, y, z, pts, c, n = 20, sx = 1, sz = 1) {
    const N = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
    for (let i = 0; i < pts.length - 1; i++) { const k = typeof c === 'function' ? c(i) : c; if (!k) continue; const sharp = pts[i][2] || pts[i + 1][2], l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) || 1, own = [(pts[i + 1][1] - pts[i][1]) / l, -(pts[i + 1][0] - pts[i][0]) / l], n0 = sharp ? own : N[i], n1 = sharp ? own : N[i + 1];
      for (let j = 0; j < n; j++) { const a = j / n * TAU, b = (j + 1) / n * TAU, P = (q, t) => [x + Math.cos(t) * q[0] * sx, y + q[1], z + Math.sin(t) * q[0] * sz], Q = (m, t) => [Math.cos(t) * m[0], m[1], Math.sin(t) * m[0]]; this.quad(P(pts[i], a), P(pts[i], b), P(pts[i + 1], b), P(pts[i + 1], a), k, Q(n0, a), Q(n0, b), Q(n1, b), Q(n1, a)); } }
    return this;
  }
  cyl(x, y, z, r0, r1, h, c, n = 12, top) { this.lathe(x, y, z, [[r0, 0], [r1, h]], c, n); if (r1 > 0) this.disc(x, y + h, z, r1, top || c, n); return this; }
  disc(x, y, z, r, c, n = 16, sx = 1, sz = 1) { for (let j = 0; j < n; j++) { const a = j / n * TAU, b = (j + 1) / n * TAU; this.tri([x, y, z], [x + Math.cos(b) * r * sx, y, z + Math.sin(b) * r * sz], [x + Math.cos(a) * r * sx, y, z + Math.sin(a) * r * sz], c, [0, 1, 0], [0, 1, 0], [0, 1, 0]); } return this; }
  /** 圓球；e 越小越方（超橢球），bend 讓兩端往下彎 */
  ball(x, y, z, rx, ry, rz, c, n = 12, m = 8, e = 1, bend = 0, from = -1) {
    const pw = v => Math.sign(v) * Math.pow(Math.abs(v), e), nw = v => Math.sign(v) * Math.pow(Math.abs(v), 2 - e), t0 = Math.asin(from);
    const P = (u, v) => { const cx = pw(Math.cos(v)) * pw(Math.cos(u)) * rx, cz = pw(Math.cos(v)) * pw(Math.sin(u)) * rz; return [x + cx, y + pw(Math.sin(v)) * ry - bend * cx * cx, z + cz]; };
    const Q = (u, v) => { const k = pw(Math.cos(v)) * pw(Math.cos(u)) * rx; const a = nw(Math.cos(v)) * nw(Math.cos(u)) / rx, b = nw(Math.sin(v)) / ry; return V.norm([a + 2 * bend * k * b, b, nw(Math.cos(v)) * nw(Math.sin(u)) / rz]); };
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const v0 = lerp(t0, Math.PI / 2, i / m), v1 = lerp(t0, Math.PI / 2, (i + 1) / m), a = j / n * TAU, b = (j + 1) / n * TAU, E = 1e-4, q = v => clamp(v, -Math.PI / 2 + E, Math.PI / 2 - E); this.quad(P(a, q(v0)), P(b, q(v0)), P(b, q(v1)), P(a, q(v1)), c, Q(a, q(v0)), Q(b, q(v0)), Q(b, q(v1)), Q(a, q(v1))); }
    return this;
  }
  /** 沿著點拉一條管子 */
  tube(pts, r, c, n = 6, taper = 1) {
    const ring = pts.map((p, i) => { const d = V.norm(V.sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)])), u = V.norm(V.cross(Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], d)), w = V.cross(d, u), R = r * lerp(1, taper, i / (pts.length - 1)); return Array.from({ length: n }, (_, j) => { const a = j / n * TAU, o = V.add(V.mul(u, Math.cos(a)), V.mul(w, Math.sin(a))); return [V.add(p, V.mul(o, R)), o]; }); });
    for (let i = 0; i < ring.length - 1; i++) for (let j = 0; j < n; j++) { const a = ring[i][j], b = ring[i][(j + 1) % n], d = ring[i + 1][j], e = ring[i + 1][(j + 1) % n]; this.quad(a[0], b[0], e[0], d[0], c, a[1], b[1], e[1], d[1]); }
    return this;
  }
  torus(x, y, z, R, r, c, n = 16, m = 6) { const p = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; p.push([x + Math.cos(a) * R, y, z + Math.sin(a) * R]); } return this.tube(p, r, c, m); }
  /** 一片一片的截面連起來：車身、機身 */
  skin(secs, c, cap = true) {
    for (let i = 0; i < secs.length - 1; i++) { const a = secs[i], b = secs[i + 1], n = a.length; for (let j = 0; j < n; j++) { const k = (j + 1) % n; this.quad(a[j], a[k], b[k], b[j], typeof c === 'function' ? c(j, i) : c); } }
    if (cap) for (const [s, i] of [[secs[0], 0], [secs[secs.length - 1], secs.length - 1]]) { const m = V.mul(s.reduce(V.add), 1 / s.length); for (let j = 0; j < s.length; j++) this.tri(m, s[j], s[(j + 1) % s.length], typeof c === 'function' ? c(-1, i) : c); }
    return this;
  }
  /** 平面形狀（x, y）往 z 拉厚 */
  prism(poly, z0, z1, c, side) { for (const [a, b, d] of ears(poly)) { this.tri([...a, z1], [...b, z1], [...d, z1], c); this.tri([...a, z0], [...d, z0], [...b, z0], c); } poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; this.quad([...a, z0], [...b, z0], [...b, z1], [...a, z1], side || c); }); return this; }
}
/** 多邊形切三角形 */
function ears(poly) {
  let p = poly.slice(), area = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1]; }); if (area < 0) p.reverse(); const out = [], x = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let guard = 0; p.length > 3 && guard < 4000; guard++) { const i = guard % p.length, a = p[(i + p.length - 1) % p.length], b = p[i], c = p[(i + 1) % p.length]; if (x(a, b, c) <= 0) continue; if (p.some(q => q !== a && q !== b && q !== c && x(a, b, q) >= 0 && x(b, c, q) >= 0 && x(c, a, q) >= 0)) continue; out.push([a, b, c]); p.splice(i, 1); }
  if (p.length === 3) out.push(p); return out;
}
/** 經過每個點的平滑曲線（單調三次內插，不會衝過頭） */
function pchip(xs, ys) {
  const n = xs.length, h = [], s = [], m = []; for (let i = 0; i < n - 1; i++) { h.push(xs[i + 1] - xs[i]); s.push((ys[i + 1] - ys[i]) / h[i]); }
  m.push(0); for (let i = 1; i < n - 1; i++) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m.push(s[i - 1] * s[i] <= 0 ? 0 : (a + b) / (a / s[i - 1] + b / s[i])); } m.push(0);
  return x => { if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1]; let i = 0; while (x > xs[i + 1]) i++; const t = (x - xs[i]) / h[i], u = t * t, v = u * t; return (2 * v - 3 * u + 1) * ys[i] + (v - 2 * u + t) * h[i] * m[i] + (3 * u - 2 * v) * ys[i + 1] + (v - u) * h[i] * m[i + 1]; };
}
