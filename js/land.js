// 島、鐵路、海：座標 x 往東、z 往南、y 往上，一格大約 1.5 公里
const COAST = [[40, -128], [52, -118], [70, -107], [61, -95], [58, -76], [45, -46], [43, -30], [35, 8], [27, 38], [14, 62], [2, 78], [-5, 95], [-8, 110], [-10, 121], [-11, 129], [-20, 128], [-30, 113], [-35, 100], [-41, 88], [-50, 79], [-54, 70], [-59, 57], [-65, 42], [-65, 23], [-62, 4], [-58, -11], [-46, -34], [-36, -52], [-23, -72], [-9, -96], [3, -112], [21, -121], [30, -126]];
const JAPAN = [[118, -196], [124, -212], [140, -222], [160, -226], [182, -222], [196, -208], [198, -190], [186, -176], [168, -170], [150, -171], [134, -175], [122, -184]];
function smooth(pts, k) { const n = pts.length, out = []; for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map(j => pts[(i + j + n) % n]); for (let j = 0; j < k; j++) { const t = j / k, u = t * t, v = u * t; out.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * v))); } } return out; }
const TW = smooth(COAST, 4), JP = smooth(JAPAN, 4);
/** 離海岸多遠：陸地是正的，海是負的；順便給最近的海岸點 */
function shore(poly, x, z) {
  let best = 1e9, bx = 0, bz = 0, inside = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [ax, az] = poly[j], [cx, cz] = poly[i], dx = cx - ax, dz = cz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)), px = ax + dx * t, pz = az + dz * t, d = (x - px) ** 2 + (z - pz) ** 2; if (d < best) { best = d; bx = px; bz = pz; } if (az > z !== cz > z && x < (cx - ax) * (z - az) / (cz - az) + ax) inside = !inside; }
  return [Math.sqrt(best) * (inside ? 1 : -1), bx, bz];
}

/** 環島鐵路：一圈封閉的曲線，照走過的長度取位置 */
const RAIL = (() => {
  const P = smooth([[-28, 92], [-34, 79], [-40, 66], [-46, 52], [-49.500, 38], [-51, 22], [-51, 6], [-47.500, -12], [-39, -32], [-28, -52], [-14, -74], [1, -94], [14, -102.500], [29, -105.500], [43, -105], [53, -98], [54.500, -84], [48, -63], [38, -40], [33, -20], [28, 2], [21, 26], [11, 48], [0, 65], [-8, 80], [-12, 94], [-13.500, 106], [-18, 112.500], [-23.500, 110], [-25.500, 102]], 40), n = P.length, L = [0]; for (let i = 0; i < n; i++) L.push(L[i] + Math.hypot(P[(i + 1) % n][0] - P[i][0], P[(i + 1) % n][1] - P[i][1])); const len = L[n];
  const raw = s => { s = (s % len + len) % len; let a = 0, b = n; while (b - a > 1) { const m = a + b >> 1; L[m] <= s ? a = m : b = m; } const t = (s - L[a]) / (L[a + 1] - L[a]), p = P[a % n], q = P[(a + 1) % n]; return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; };
  let off = 0, best = 1e9; for (let s = 0; s < len; s += .25) { const [x, z] = raw(s), d = Math.hypot(x + 26, z - 99); if (d < best) { best = d; off = s; } }
  const at = s => raw(s + off), dir = s => { const a = at(s - .6), b = at(s + .6), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const dist = (x, z) => { let m = 1e9; for (let i = 0; i < n; i += 4) m = Math.min(m, (P[i][0] - x) ** 2 + (P[i][1] - z) ** 2); return Math.sqrt(m); };
  /** 站在鐵路旁的座標系：x 是往前開（畫面右邊）、z 朝向鏡頭 */
  const frame = (s, turn = 0) => { const [x, z] = at(s), [dx, dz] = dir(s); return M.mul([dx, 0, dz, 0, 0, 1, 0, 0, -dz, 0, dx, 0, x, 0, z, 1], M.ry(turn)); };
  return { len, at, dir, dist, frame };
})();
/** 每一站在鐵路上的位置 */
const ST = { start: 0, food: 27, where: 56, ramen: 77, house: 98, three: 126, pop: 0, screen: 0, east: 0 };
{ const near = (x, z) => { let b = 1e9, r = 0; for (let s = 0; s < RAIL.len; s += .25) { const p = RAIL.at(s), d = Math.hypot(p[0] - x, p[1] - z); if (d < b) { b = d; r = s; } } return r; }; ST.pop = near(25, -105); ST.screen = near(47, -103.500); ST.east = near(30, -6); }

/** 不能長山、不能種樹的地方：[x, z, 半徑] */
const CLEAR = [];
for (const [s, z, r] of [[ST.start, 8, 17], [ST.start + 12, 10, 16], [ST.food, 6, 19], [ST.where, 6, 19], [ST.ramen, 4, 17], [ST.house, 6, 19], [ST.house, 20, 15], [ST.three, 6, 20], [ST.three, 20, 15], [ST.food, 20, 14], [ST.where, 20, 14], [ST.pop, 8, 24], [ST.pop + 12, 12, 22], [ST.screen, 10, 22], [ST.east, 8, 18], [ST.east - 14, 6, 14], [ST.start - 14, 6, 13]]) { const p = M.pt(RAIL.frame(s), [0, 0, z]); CLEAR.push([p[0], p[2], r]); }
function height(x, z, sd, rail) {
  let k = ramp(sd, 9, 24) * ramp(rail, 8, 24); for (const [a, b, r] of CLEAR) k *= ramp(Math.hypot(x - a, z - b), r * .82, r * 1.5);
  const n = noise(x * .07 + 9, z * .07) * .6 + noise(x * .17, z * .17 + 4) * .28 + noise(x * .4, z * .4) * .12; return k * (5 + n * n * 46);
}
const GREEN = ['#8CC46A', '#84BE66', '#93C96F'], HILL = ['#63A85E', '#58A05A', '#6CB063'], PEAK = ['#4B8C5C', '#438356', '#549461'], ROCK = ['#8D9C8B', '#80917F'];
/** 低多邊形的島：靠海岸的點直接吸到海岸線上，邊緣才會順 */
function island(poly, box, hill, B) {
  const g = 2, [x0, z0, x1, z1] = box, W = Math.round((x1 - x0) / g), H = Math.round((z1 - z0) / g), P = [];
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) { let x = x0 + i * g + (j & 1 ? g * .5 : 0), z = z0 + j * g; const [sd, bx, bz] = shore(poly, x, z); let d = sd; if (Math.abs(sd) < g * .55) { x = bx; z = bz; d = 0; } const y = d <= 0 ? -1.25 : d < 3 ? lerp(-1.25, 0, ramp(d, 0, 3) * .4 + d / 3 * .6) : hill(x, z, d); P.push([x, Math.min(y, 40), z, d]); }
  const r = random(7), face = (a, b, c) => { if (a[3] <= 0 && b[3] <= 0 && c[3] <= 0 && Math.max(a[3], b[3], c[3]) < 0) return; if (a[3] < 0 || b[3] < 0 || c[3] < 0) return; const y = (a[1] + b[1] + c[1]) / 3, d = Math.min(a[3], b[3], c[3]), n = V.norm(V.cross(V.sub(b, a), V.sub(c, a))), k = Math.abs(n[1]), set = d < 1.8 ? ['#EBDCB2', '#E8D8AB'] : y > 21 ? ROCK : y > 8 ? PEAK : y > 1.2 ? HILL : GREEN; const col = set[Math.floor(r() * set.length)]; B(a[2]).tri(a.slice(0, 3), b.slice(0, 3), c.slice(0, 3), k < .62 && y > 6 ? '#3E7A52' : col); };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = P[j * (W + 1) + i], b = P[j * (W + 1) + i + 1], c = P[(j + 1) * (W + 1) + i], d = P[(j + 1) * (W + 1) + i + 1]; if (j & 1) { face(a, b, d); face(a, d, c); } else { face(a, b, c); face(b, d, c); } }
}
/** 海面的格子：每個點記住離岸多遠，浪花靠它畫 */
function ocean() {
  const out = [], g = 4, x0 = -140, x1 = 260, z0 = -290, z1 = 210, W = (x1 - x0) / g, H = (z1 - z0) / g, D = []; for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) { const x = x0 + i * g, z = z0 + j * g; D.push(-Math.max(x < 100 ? shore(TW, x, z)[0] : -60, x > 60 && z < -120 ? shore(JP, x, z)[0] : -60)); }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = x0 + i * g, z = z0 + j * g, a = D[j * (W + 1) + i], b = D[j * (W + 1) + i + 1], c = D[(j + 1) * (W + 1) + i], d = D[(j + 1) * (W + 1) + i + 1]; if (Math.max(a, b, c, d) < -6) continue; out.push(x, a, z, x + g, b, z, x, c, z + g, x + g, b, z, x + g, d, z + g, x, c, z + g); }
  const F = 1600, q = (a, b, c, d) => out.push(a, 60, b, c, 60, b, a, 60, d, c, 60, b, c, 60, d, a, 60, d); q(-F, -F, F, z0); q(-F, z1, F, F); q(-F, z0, x0, z1); q(x1, z0, F, z1); return out;
}
/** 把模型照南北切成幾塊，看不到的就不畫 */
function slices(engine, size = 46) { const map = new Map(); const get = z => { const k = Math.floor(z / size); if (!map.has(k)) map.set(k, new Mesh()); return map.get(k); }; get.done = opt => { for (const m of map.values()) if (m.p.length) engine.add(m, opt); }; return get; }

function buildLand(E) {
  const B = slices(E); island(TW, [-72, -134, 78, 136], (x, z, d) => height(x, z, d, RAIL.dist(x, z)), B); island(JP, [112, -230, 202, -166], (x, z, d) => 0, B); B.done();
  E.ocean(ocean());
  // 鐵軌：道碴、枕木、兩條鋼軌、電線桿
  const R = slices(E), n = Math.round(RAIL.len / 1.1), sec = (s, z, y) => { const m = RAIL.frame(s); return M.pt(m, [0, y, z]); };
  for (let i = 0; i < n; i++) { const a = i / n * RAIL.len, b = (i + 1) / n * RAIL.len, m = R(RAIL.at(a)[1]); const q = (z0, y0, z1, y1, c) => m.quad(sec(a, z0, y0), sec(b, z0, y0), sec(b, z1, y1), sec(a, z1, y1), c); q(1.6, 0, 1.15, .22, '#BDB4A5'); q(1.15, .22, -1.15, .22, '#CBC3B4'); q(-1.15, .22, -1.6, 0, '#BDB4A5'); for (const z of [.55, -.55]) { q(z + .06, .22, z + .06, .42, '#6E7B84'); q(z + .06, .42, z - .06, .42, '#DDE4E8'); q(z - .06, .42, z - .06, .22, '#6E7B84'); } m.in(RAIL.frame(a), m => m.box(0, .2, 0, .34, .1, 1.9, '#8A6A50')); }
  for (let s = 5; s < RAIL.len - 70; s += 11) if (CLEAR.every(([a, b, q]) => Math.hypot(RAIL.at(s)[0] - a, RAIL.at(s)[1] - b) > q)) R(RAIL.at(s)[1]).in(RAIL.frame(s), m => { m.box(0, 0, -2, .16, 4.4, .16, '#7F8D92'); m.box(0, 3.9, -1.1, .09, .09, 1.9, '#7F8D92'); });
  R.done();
  // 樹、田、小房子
  const T = slices(E), r = random(42), free = (x, z, pad = 0) => CLEAR.every(([a, b, q]) => Math.hypot(x - a, z - b) > q * .95 + pad);
  for (let i = 0, k = 0; i < 9000 && k < 1050; i++) { const x = lerp(-70, 74, r()), z = lerp(-130, 132, r()), sd = shore(TW, x, z)[0]; if (sd < 3.4) continue; const rail = RAIL.dist(x, z); if (rail < 3.4 || !free(x, z)) continue; const y = height(x, z, sd, rail); if (y > 17 || (y < 1 && r() < .55)) continue; k++; tree(T(z), x, y - .25, z, .75 + r() * .7, y > 2 ? (r() < .6 ? 'cone' : 'round') : z > 40 && r() < .4 ? 'palm' : r() < .7 ? 'round' : 'cone', r); }
  for (let i = 0, k = 0; i < 4000 && k < 150; i++) { const s = r() * RAIL.len, side = r() < .5 ? 1 : -1, z = side * (4 + r() * 11), m = RAIL.frame(s), p = M.pt(m, [0, 0, z]), sd = shore(TW, p[0], p[2])[0], w = 2.6 + r() * 2.4, d = 1.8 + r() * 1.6; if (sd < 4.5 + d || RAIL.dist(p[0], p[2]) < 2.6 + d || !free(p[0], p[2], 2) || height(p[0], p[2], sd, RAIL.dist(p[0], p[2])) > .1) continue; k++; T(p[2]).in(M.mul(m, M.t(0, 0, z)), m => r() < .72 ? (m.box(0, -.2, 0, w, .26, d, '#A9C95B', ['#B6D667', '#A5CF63', '#D9D679', '#8FD0C0'][Math.floor(r() * 4)])) : cottage(m, r)); }
  T.done();
}
function tree(m, x, y, z, k, kind, r = Math.random) {
  if (kind === 'palm') { m.at(x, y, z, m => { const b = r() * .5 - .25, top = [b * 1.6, 3.3, 0]; m.tube([[0, 0, 0], [b * .5, 1.7, 0], top], .15, '#A98662', 5, .7); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, c = Math.cos(a), s = Math.sin(a), w = .26, A = V.add(top, [c * .9, .38, s * .9]), B = V.add(top, [c * 1.75, -.35, s * 1.75]); m.quad(V.add(top, [0, .05, 0]), V.add(A, [-s * w, 0, c * w]), B, V.add(A, [s * w, 0, -c * w]), i & 1 ? '#4FA368' : '#5FB374'); } }, r() * 6, k); return; }
  m.at(x, y, z, m => { m.cyl(0, 0, 0, .14, .1, .8, '#7C5B41', 5); if (kind === 'cone') { const c = ['#3F8757', '#4A9360'][r() < .5 ? 0 : 1]; m.cyl(0, .55, 0, .85, 0, 1.5, c, 7); m.cyl(0, 1.25, 0, .62, 0, 1.35, shade(c, .08), 7); } else { const c = ['#5FAE62', '#6CB868', '#55A35C'][Math.floor(r() * 3)]; m.ball(0, 1.45, 0, .85, .8, .85, c, 7, 5); m.ball(.5, 1.15, .2, .5, .46, .5, shade(c, -.06), 6, 4); } }, r() * 6, k);
}
function cottage(m, r) { const w = 1.8 + r() * .8, h = 1.1 + r() * .7, c = ['#F4EAD6', '#EADBC4', '#F1E3E0'][Math.floor(r() * 3)], t = ['#C9583F', '#5A6B7A', '#B7603F'][Math.floor(r() * 3)]; m.box(0, 0, 0, w, h, 1.5, c); m.prism([[-w / 2 - .2, h], [w / 2 + .2, h], [0, h + .8]], -.95, .95, t); m.box(0, 0, .76, .4, .75, .05, '#7A5A44'); m.box(w * .3, .5, .76, .35, .35, .05, ['#6F93A6', 1]); }
