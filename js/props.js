// 道具：火車、食物、房子、人
const C = { cream: '#F8F0DE', red: '#E0472E', ink: '#26323D', steel: '#93A0A7', wood: '#7D5136', woodD: '#5B3A28', woodL: '#C0925F', tile: '#566573', tileL: '#647486', plaster: '#F5EEDF', shoji: '#FFF4D8', stone: '#CFD0C8', dark: '#333F49', glass: ['#3F5A6B', .97], lamp: ['#FFD98A', 1] };
const FACE = ['#F6D3B3', '#EFC5A2', '#FADBC0'], CLOTH = ['#E0472E', '#2F6FB0', '#F2B632', '#4E9A67', '#F4F0E6', '#8A5FB0', '#EE8FA8', '#37474F'], HAIR = ['#2B2A2E', '#3A2A22', '#5A3B28'];
function person(m, x, z, r, k = 1, y = 0, ry = 0) { m.at(x, y, z, m => { const c = CLOTH[Math.floor(r() * CLOTH.length)], h = HAIR[Math.floor(r() * 3)]; m.lathe(0, 0, 0, [[.17, 0], [.2, .3], [.13, .68], [.02, .74]], c, 9); m.ball(0, .92, 0, .2, .21, .2, FACE[Math.floor(r() * 3)], 9, 7); m.ball(0, .97, -.03, .215, .2, .21, h, 9, 4, 1, 0, .12); }, ry, k); }

/** 車身截面：[左右, 高]，照順序一圈 */
const HULL = [[.86, .52], [.9, .95], [.9, 1.3], [.9, 2], [.82, 2.32], [.55, 2.56], [0, 2.64], [-.55, 2.56], [-.82, 2.32], [-.9, 2], [-.9, 1.3], [-.9, .95], [-.86, .52]];
function bogies(m, half) { for (const x of [-half, half]) { m.box(x, .5, 0, 1.5, .2, 1.3, C.dark); for (const d of [-.45, .45]) for (const z of [-.55, .55]) m.in(M.all(M.t(x + d, .68, z), M.rx(Math.PI / 2)), m => m.lathe(0, 0, 0, [[0, -.08], [.27, -.08], [.27, .08], [0, .08]], '#5B666E', 10)); } }
function railcar(m, nose) {
  const L = 5.9, a = -L / 2, b = L / 2, at = (x, k, dy = 0, q = 1) => HULL.map(([z, y]) => [x, .52 + (y - .52) * q + dy, z * k]), col = j => j === 0 || j === 1 || j === 10 || j === 11 ? C.red : j === 12 ? '#4A555D' : j === 2 || j === 9 ? C.cream : j === -1 ? C.cream : '#E4DCCB';
  m.skin([at(a, .97), at(a + .08, 1), at(b - .1, 1), ...(nose ? [at(b + .3, .97, 0, .96), at(b + .62, .84, 0, .82)] : [at(b, .97)])], (j, i) => nose && i === 4 && j === -1 ? C.red : col(j));
  for (const z of [-.91, .91]) { for (let i = 0; i < 6; i++) m.box(a + .75 + i * .88, 1.42, z, .66, .56, .04, C.glass); m.box(a + .22, .8, z, .5 * .62, 1.2, .05, '#EFE6D2'); m.box(b - .4, .75, z, .5, 1.25, .05, '#EFE6D2'); m.box(b - .4, 1.42, z * 1.01, .34, .5, .05, C.glass); m.box(0, 1.2, z, L - .1, .07, .05, '#FFFFFF'); }
  if (nose) { m.in(M.all(M.t(b + .47, 1.42, 0), M.rz(.62)), m => { m.box(.06, -.02, .37, .06, .62, .68, C.glass); m.box(.06, -.02, -.37, .06, .62, .68, C.glass); }); for (const z of [-.5, .5]) m.in(M.all(M.t(b + .58, .98, z), M.rz(-Math.PI / 2)), m => m.cyl(0, 0, 0, .15, .13, .1, C.lamp, 10)); m.box(b + .62, .55, 0, .12, .24, 1.2, C.dark); }
  m.box(-.9, 2.6, 0, 1.5, .18, .9, '#C9C4B7'); m.box(1.2, 2.6, 0, 1.2, .18, .9, '#C9C4B7'); bogies(m, 1.95);
}
function wagon(m) { m.box(0, .78, 0, 4.9, .22, 1.9, '#4C5963', C.woodL); m.box(0, .86, .96, 4.9, .2, .06, C.red); m.box(0, .86, -.96, 4.9, .2, .06, C.red); bogies(m, 1.55); }

function nigiri(m, kind) {
  m.ball(0, .42, 0, 1.12, .42, .56, '#FFFBF0', 18, 10, .55); const [c, s] = { salmon: ['#FF8A4C', '#FFD3B0'], tuna: ['#D93A3F', '#EC6B69'], egg: ['#FFD052', '#FFE08A'] }[kind];
  if (kind === 'egg') { m.in(M.t(0, .8, 0), m => { m.ball(0, .14, 0, 1.22, .24, .58, c, 18, 10, .4); m.box(0, -.62, .0, .34, 1.02, 1.22, '#25382F'); m.box(0, .39, 0, .34, .02, 1.1, '#25382F'); }); return; }
  m.ball(0, 1, 0, 1.36, .22, .66, c, 22, 10, .62, .16); for (let i = -3; i <= 3; i++) { const p = []; for (let j = 0; j <= 8; j++) { const z = lerp(-.62, .62, j / 8), x = i * .34 + Math.abs(z) * .28; p.push([x, 1.222 - .16 * x * x - Math.pow(Math.abs(z) / .66, 3.2) * .2, z]); } m.tube(p, .035, s, 5); }
}
function sushiSet(m) { // 木頭壽司台
  m.box(0, .35, 0, 4.9, .3, 3, C.woodL, '#D9B07A'); m.box(-1.4, 0, 0, .4, .4, 2.6, C.wood); m.box(1.4, 0, 0, .4, .4, 2.6, C.wood);
  m.at(-1.25, .65, .55, m => nigiri(m, 'salmon'), 1.15, .92); m.at(.1, .65, .55, m => nigiri(m, 'tuna'), 1.15, .92); m.at(1.45, .65, .55, m => nigiri(m, 'egg'), 1.15, .92);
  for (let i = 0; i < 3; i++) m.at(-1.7 + i * .95, .65, -1, m => { m.cyl(0, 0, 0, .44, .44, .62, '#22352D', 16, '#FFFBF0'); m.disc(0, .635, 0, .16, i & 1 ? '#FFB03B' : '#F0614A', 10); m.cyl(.1, .62, .05, .05, .05, .03, '#6DB45B', 6); });
  m.at(1.6, .65, -1, m => { m.ball(0, .1, 0, .34, .24, .3, '#9CCB5D', 8, 5); for (let i = 0; i < 5; i++) m.ball(.45 + i * .06, .1 + i * .05, -.1 + i * .06, .2, .16, .05, '#FFB9B4', 7, 4); });
}
/** 拉麵；湯面高度 1.55，碗口半徑 2.3 */
function ramenBowl(m) {
  m.lathe(0, 0, 0, [[1.02, 0], [1.02, .28, 1], [.98, .3], [1.6, .62], [2.08, 1.15], [2.34, 1.86], [2.4, 1.98], [2.3, 2.0], [2.2, 1.8], [2.02, 1.4]], i => i < 1 ? '#B5321F' : i < 5 ? C.red : '#FFF6E6', 44);
  for (let i = 0; i < 26; i++) m.in(M.all(M.ry(i / 26 * TAU), M.t(0, 1.47, 2.215), M.rx(.31)), m => { m.box(0, -.11, 0, .4, .055, .03, '#FFE9C4'); m.box(-.17, -.11, 0, .055, .3, .03, '#FFE9C4'); m.box(.02, .14, 0, .33, .055, .03, '#FFE9C4'); m.box(.16, -.0, 0, .055, .19, .03, '#FFE9C4'); });
  m.disc(0, 1.62, 0, 2.12, '#E39A3C', 40); const r = random(5); for (let i = 0; i < 26; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 1.75; m.disc(Math.cos(a) * q, 1.628 + i * .0004, Math.sin(a) * q, .06 + r() * .14, i % 3 ? '#F0B45A' : '#F6C878', 10); }
  for (let i = 0; i < 34; i++) { const z = lerp(-1.25, 1.25, i / 33), p = [], a = r() * 6, w = Math.sqrt(3.4 - z * z) * .95; for (let j = 0; j <= 12; j++) { const t = j / 12; p.push([lerp(-w, w, t), 1.64 + Math.sin(t * Math.PI) * .14 + Math.sin(t * 13 + a) * .045, z + Math.sin(t * 9 + a) * .11]); } m.tube(p, .062, i % 3 ? '#FBE08E' : '#F5D274', 5); }
  m.at(-.95, 1.78, .72, m => { m.in(M.rx(-.2), m => { m.ball(0, 0, 0, .56, .5, .44, '#FFF6E8', 16, 8, 1, 0, -1); m.in(M.t(0, .02, .02), m => { m.in(M.rx(.5), m => { m.disc(0, .43, .1, .47, '#FFFDF6', 20, 1.1, .85); m.disc(0, .445, .1, .28, '#FF9E2C', 18); m.disc(-.04, .452, .08, .15, '#FFB851', 14); }); }); }); }, .5, 1.1);
  for (const [x, z, a] of [[.95, .62, .3], [.45, 1.12, .7]]) m.at(x, 1.8, z, m => m.in(M.all(M.rx(.32), M.rz(-.1)), m => { m.cyl(0, 0, 0, .66, .66, .13, '#A85B3B', 20, '#E9A58C'); m.disc(0, .137, 0, .44, '#F4C7B4', 16, 1, .7); m.disc(.06, .144, .02, .22, '#DB8F76', 12, 1.2, .6); }), a);
  m.at(.05, 1.84, .28, m => m.in(M.all(M.rx(.4)), m => { const p = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; p.push([Math.cos(a) * (i & 1 ? .44 : .37), Math.sin(a) * (i & 1 ? .44 : .37)]); } m.in(M.rx(-Math.PI / 2), m => m.prism(p, 0, .1, '#FFFFFF')); const s = []; for (let i = 0; i <= 26; i++) { const a = i * .42, q = .03 + i * .0105; s.push([Math.cos(a) * q, .112, Math.sin(a) * q]); } m.tube(s, .032, '#F2668B', 5); }));
  for (let i = 0; i < 3; i++) m.at(-.2 + i * .34, 1.35, -1.55 + i * .06, m => m.in(M.rx(-.16), m => m.box(0, 0, 0, 1.15, 1.75, .05, '#22392F', '#2F4C3F')), -.12 + i * .14);
  for (let i = 0; i < 26; i++) { const a = r() * TAU, q = r() * .62; m.at(-.35 + Math.cos(a) * q, 1.8 + r() * .1, 1.15 + Math.sin(a) * q * .55, m => m.in(M.rx(r() - .5), m => m.lathe(0, 0, 0, [[.1, 0], [.1, .07], [.05, .07], [.05, 0]], i & 1 ? '#79BE5A' : '#A9D977', 8)), r() * 3); }
  for (let i = 0; i < 5; i++) m.at(-1.5 + i * .14, 1.74, -.35 + i * .13, m => m.box(0, 0, 0, .16, .14, 1, '#C08A4A', '#D3A05C'), .5 + i * .05);
}
/** 夾起來的麵：筷子＋麵條，會上下動 */
function ramenLift(m) { const r = random(9); for (let i = 0; i < 16; i++) { const a = r() * TAU, q = r() * .2, x = Math.cos(a) * q * 1.6, z = Math.sin(a) * q, w = r() * 6, p = []; for (let j = 0; j <= 10; j++) { const t = j / 10; p.push([x * (1 + t * 1.2) + Math.sin(t * 5 + w) * .05, -2.7 * t, z * (1 + t * 1.6) + Math.cos(t * 4 + w) * .05]); } m.tube(p, .06, i % 3 ? '#FBE08E' : '#F5D274', 5); } for (const z of [-.13, .13]) m.tube([[-.75, -.12, z * 1.2], [1.4, .5, z * 1.7], [4.6, 1.45, z * 2.9]], .085, '#8E3B2A', 7, 1.5); }
function curry(m) {
  m.lathe(0, 0, 0, [[1.5, 0], [1.6, .12], [2.5, .42], [2.62, .46], [2.5, .5], [1.7, .26], [0, .24]], '#FBFDFE', 36, 1.08, .84); m.lathe(0, .02, 0, [[2.53, .47], [2.6, .485], [2.62, .46]], '#3F78B5', 36, 1.08, .84);
  m.ball(.62, .3, -.05, 1.62, .42, 1.25, '#8E4A1C', 26, 8, .85); m.ball(.72, .42, .1, 1.35, .36, 1, '#A35A22', 24, 8, .9); m.ball(-1.05, .32, 0, 1.2, .95, 1.18, '#FFFDF4', 20, 10);
  for (let i = 0; i < 5; i++) m.at(-.72 + i * .47, .66 + i * .02, .12, m => m.in(M.rz(.5), m => { m.ball(0, .28, 0, .19, .62, .82, '#C97A2B', 10, 8, .55); m.ball(.045, .28, 0, .17, .52, .7, '#F7D9AE', 10, 8, .55); }), .08);
  for (const [x, z, c] of [[1.75, .55, '#F28A2E'], [1.35, -.62, '#F28A2E'], [1.95, -.2, '#F3D27A'], [.9, .85, '#F3D27A'], [.55, -.8, '#F28A2E']]) m.at(x, .66, z, m => m.ball(0, 0, 0, .24, .2, .24, c, 8, 6, .5), x * 3); for (let i = 0; i < 9; i++) m.ball(-1.75 + (i % 3) * .14, .72 + (i % 2) * .07, .5 + Math.floor(i / 3) * .13, .1, .08, .1, '#D8293A', 6, 4);
  m.tube([[2.3, .62, 1.55], [.9, .35, 2.05], [-.6, .3, 2.2]], .07, '#C7D0D6', 6); m.ball(-1.05, .3, 2.24, .52, .1, .3, '#D7DFE4', 12, 6);
}
/** 屋瓦：中間凹下去的坡面，加一條一條的瓦。a、b 是屋簷兩端，c、d 是屋脊兩端 */
function slope(m, a, b, c, d, col = C.tile, ribs = 12, dip = .16, thick = .13) {
  const n = 5, P = (u, v) => { const e = V.mix(V.mix(a, b, u), V.mix(d, c, u), v); e[1] -= Math.sin(v * Math.PI) * dip * V.len(V.sub(d, a)) * .55; e[1] += Math.pow(Math.abs(u * 2 - 1), 5) * .16 * (1 - v); return e; };
  for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const u0 = j / 6, u1 = (j + 1) / 6, v0 = i / n, v1 = (i + 1) / n; m.quad(P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1), col); }
  for (let j = 0; j < 6; j++) { const p = P(j / 6, 0), q = P((j + 1) / 6, 0); m.quad(V.add(p, [0, -thick, 0]), V.add(q, [0, -thick, 0]), q, p, shade(col, -.18)); }
  for (let i = 0; i <= ribs; i++) { const u = lerp(.01, .99, i / ribs), pts = []; for (let k = 0; k <= n; k++) pts.push(V.add(P(u, k / n), [0, .035, 0])); m.tube(pts, .06, shade(col, .1), 5); const e = P(u, 0); m.ball(e[0], e[1] - .02, e[2], .085, .085, .085, shade(col, .2), 6, 4); }
}
/** 日式老屋：高腳木地板、紙門、緣側、入母屋屋頂 */
function japaneseHouse(m, { w = 8, d = 4.6, h = 2.3, shut = [], wall = C.plaster, roof = C.tile } = {}) {
  const f = .62, y = f + h, X = w / 2, Z = d / 2; for (let x = -X + .3; x <= X; x += (w - .6) / 5) for (const z of [-Z + .3, Z - .3, Z + .8]) m.box(x, 0, z, .24, f, .24, '#B9B4A8'); m.box(0, f - .16, .45, w + .1, .2, d + 1.1, C.woodD, C.woodL);
  m.box(0, f, -Z + .1, w, h, .2, wall); m.box(-X + .1, f, 0, .2, h, d, wall); m.box(X - .1, f, 0, .2, h, d, wall); for (const s of [-1, 1]) { m.box(s * (X + .02), f, 0, .1, .95, d, C.wood); for (let z = -Z + .3; z < Z; z += .42) m.box(s * (X + .08), f, z, .05, .95, .07, C.woodD); m.box(s * (X + .02), f + h - .5, 0, .12, .14, d, C.woodD); m.box(s * (X + .04), f + 1.2, .2, .1, .62, 1.3, C.shoji && ['#FFF0CC', 1]); m.box(s * (X + .1), f + 1.48, .2, .06, .06, 1.3, C.woodD); }
  const n = Math.round(w / 1.15), s = w / n; for (let i = 0; i < n; i++) { const x = -X + (i + .5) * s, k = shut[i]; if (k === 'open') { m.box(x, f, Z - 1.3, s, h, .1, ['#E9C98F', 1]); continue; } if (k === 'wood') { m.box(x, f, Z - .1, s, h, .14, C.wood); for (let j = 0; j < 5; j++) m.box(x - s / 2 + (j + .5) * s / 5, f, Z - .02, .06, h - .4, .05, C.woodD); continue; } if (k === 'none') continue;
    m.box(x, f, Z - .1, s - .06, .55, .1, C.woodL); m.box(x, f + .55, Z - .1, s - .06, h - 1.05, .08, ['#FFF2D0', 1]); m.box(x, f + h - .5, Z - .1, s - .06, .5, .1, wall); for (const q of [-.5, -.17, .17, .5]) m.box(x + q * (s - .1), f + .5, Z - .04, .05, h - .95, .05, C.wood); for (const q of [0, .25, .5, .75, 1]) m.box(x, f + .55 + q * (h - 1.1), Z - .04, s - .06, .045, .05, C.wood); }
  for (let i = 0; i <= n; i++) m.box(-X + i * s, f, Z - .06, .15, h, .18, C.woodD); m.box(0, f + h - .55, Z - .02, w, .12, .14, C.woodD);
  for (let i = 0; i <= 4; i++) m.box(-X + .1 + i * (w - .2) / 4, f, Z + .9, .13, h - .15, .13, C.woodD); m.box(0, y - .24, Z + .9, w, .16, .13, C.woodD);
  // 屋頂：下面一圈斜簷，上面山形
  const o = 1.15, u = w / 2 + o, v0 = -Z - .8, v1 = Z + 1.75, iu = w / 2 - .55, a0 = -Z + .55, a1 = Z + .1, ye = y - .22, ym = y + .98, yr = y + 2.35, zr = (a0 + a1) / 2;
  slope(m, [-u, ye, v1], [u, ye, v1], [iu, ym, a1], [-iu, ym, a1], roof, Math.round(w * 2.3)); slope(m, [u, ye, v0], [-u, ye, v0], [-iu, ym, a0], [iu, ym, a0], roof, Math.round(w * 2.3)); slope(m, [u, ye, v1], [u, ye, v0], [iu, ym, a0], [iu, ym, a1], roof, 13); slope(m, [-u, ye, v0], [-u, ye, v1], [-iu, ym, a1], [-iu, ym, a0], roof, 13);
  for (const [a, b] of [[[u, ye, v1], [iu, ym, a1]], [[-u, ye, v1], [-iu, ym, a1]], [[u, ye, v0], [iu, ym, a0]], [[-u, ye, v0], [-iu, ym, a0]]]) m.tube([V.add(a, [0, .16, 0]), V.add(V.mix(a, b, .5), [0, -.02, 0]), V.add(b, [0, .1, 0])], .13, shade(roof, -.12), 6);
  const g = iu + .5; slope(m, [-g, ym - .1, a1 + .28], [g, ym - .1, a1 + .28], [g, yr, zr], [-g, yr, zr], roof, Math.round(w * 2), .13); slope(m, [g, ym - .1, a0 - .28], [-g, ym - .1, a0 - .28], [-g, yr, zr], [g, yr, zr], roof, Math.round(w * 2), .13);
  for (const q of [-1, 1]) { const x = q * (iu - .02); m.tri([x, ym - .1, a1], [x, ym - .1, a0], [x, yr - .15, zr], C.plaster); m.box(x + q * .06, ym - .02, zr, .08, 1.15, .1, C.woodD); m.box(x + q * .06, ym + .3, zr, .08, .09, 1.3, C.woodD); m.box(q * (g + .02), yr - .12, zr, .3, .55, .5, shade(roof, -.15)); }
  m.box(0, yr - .04, zr, g * 2, .2, .36, shade(roof, -.1)); m.box(0, yr + .14, zr, g * 2, .13, .24, shade(roof, .12));
}
function stoneLantern(m, x, z, k = 1) { m.at(x, 0, z, m => { m.cyl(0, 0, 0, .42, .36, .18, C.stone, 6); m.cyl(0, .18, 0, .15, .13, .85, C.stone, 8); m.cyl(0, 1.03, 0, .2, .4, .16, C.stone, 6); m.cyl(0, 1.19, 0, .26, .26, .4, ['#FFE2A0', 1], 6); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; m.box(Math.cos(a) * .27, 1.19, Math.sin(a) * .27, .07, .4, .07, C.stone); } m.cyl(0, 1.59, 0, .58, .1, .34, '#BDBFB6', 6); m.ball(0, 2, 0, .1, .14, .1, C.stone, 6, 5); }, 0, k); }
function pine(m, x, z, k = 1) { m.at(x, 0, z, m => { m.tube([[0, 0, 0], [.35, .9, 0], [-.15, 1.8, .1], [.4, 2.7, 0], [.2, 3.3, 0]], .19, '#6B4A35', 7, .45); m.tube([[.3, 1.1, 0], [1.3, 1.6, .2]], .08, '#6B4A35', 5); m.tube([[-.1, 1.9, 0], [-1.1, 2.3, -.1]], .07, '#6B4A35', 5); for (const [a, b, c, r] of [[1.45, 1.75, .2, .85], [-1.25, 2.45, -.1, .8], [.35, 3.5, 0, .95], [.75, 2.7, -.35, .62], [-.35, 1.45, .55, .55]]) { m.ball(a, b, c, r, r * .36, r * .8, '#3E8458', 10, 6); m.ball(a - .1, b + r * .16, c, r * .72, r * .3, r * .55, '#4F9A66', 9, 5); } }, 0, k); }
function sakura(m, x, z, k = 1, seed = 3) { const r = random(seed); m.at(x, 0, z, m => { m.tube([[0, 0, 0], [.12, .9, 0], [0, 1.7, 0]], .2, '#6E4A44', 6, .6); for (const [a, b, c] of [[.9, 2.3, .2], [-.9, 2.4, -.1], [.1, 2.7, .7], [0, 2.9, -.6]]) m.tube([[0, 1.5, 0], [a, b, c]], .09, '#6E4A44', 5, .5); for (let i = 0; i < 11; i++) { const a = r() * TAU, q = r() * 1.25, s = .55 + r() * .4; m.ball(Math.cos(a) * q, 2.5 + r() * .95, Math.sin(a) * q, s, s * .85, s, ['#FFC4D3', '#FFB3C7', '#FFD6E0'][i % 3], 8, 6); } }, 0, k); }
function torii(m, k = 1) { m.in(M.s(k), m => { for (const x of [-1.35, 1.35]) { m.cyl(x, 0, 0, .21, .17, 3.3, C.red, 10); m.cyl(x, 0, 0, .28, .28, .35, C.ink, 10); } m.box(0, 2.45, 0, 3.7, .24, .2, C.red); m.prism([[-2.35, 3.42], [-1.2, 3.3], [1.2, 3.3], [2.35, 3.42], [2.5, 3.78], [1.2, 3.62], [-1.2, 3.62], [-2.5, 3.78]].map(p => p), -.2, .2, C.red); m.prism([[-2.52, 3.74], [-1.2, 3.6], [1.2, 3.6], [2.52, 3.74], [2.58, 3.92], [1.2, 3.77], [-1.2, 3.77], [-2.58, 3.92]], -.26, .26, C.ink); m.box(0, 2.69, 0, .34, .62, .14, C.red); }); }
function fuji(m, R, H, seg = 30, seed = 2) {
  const r = random(seed), jag = Array.from({ length: seg }, () => .54 + r() * .13), rad = t => R * (Math.pow(1 - t, 1.75) * .885 + .115 * (1 - t) + .03), P = (t, j) => { const a = j / seg * TAU, w = 1 + (hash(j % seg, Math.round(t * 20)) - .5) * .06; return [Math.cos(a) * rad(t) * w, t * H, Math.sin(a) * rad(t) * w]; };
  for (let j = 0; j < seg; j++) { const k = (j + 1) % seg, a = jag[j], b = jag[k], S = [0, .1, .24, .4]; for (let i = 0; i < 3; i++) m.quad(P(S[i], j), P(S[i], j + 1), P(S[i + 1], j + 1), P(S[i + 1], j), ['#5C8F7C', '#5579A0', '#4F6F9C'][i]); m.quad(P(.4, j), P(.4, j + 1), P(b, j + 1), P(a, j), '#5A7AA8'); m.quad(P(a, j), P(b, j + 1), P(.97, j + 1), P(.97, j), '#FFFFFF'); m.tri(P(.97, j), P(.97, j + 1), [0, .93 * H, 0], '#DCE7F1'); }
}

/** 一大碗白飯：碗、堆高的飯、一粒一粒的米 */
function riceBowl(m) {
  const r = random(17); m.cyl(0, 0, 0, .95, .85, .34, '#2F6FB0', 26); m.lathe(0, .3, 0, [[.8, 0], [1.55, .5], [2.05, 1.15], [2.25, 1.9], [2.12, 1.9], [1.95, 1.5]], ['#F7F5EE', 1], 34); m.torus(0, 2.16, 0, 2.21, .07, '#2F6FB0', 34, 6); m.torus(0, 1.72, 0, 2.2, .045, '#2F6FB0', 34, 5);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; m.in(M.all(M.ry(a), M.t(0, 1.24, 1.83), M.rx(-.62)), m => m.ball(0, 0, 0, .2, .2, .09, '#2F6FB0', 10, 7)); }
  m.ball(0, 1.95, 0, 2.08, 1.55, 2.08, '#FBF8EF', 28, 12, 1, 0, 0);
  for (let i = 0; i < 330; i++) { const a = r() * TAU, u = Math.pow(r(), .7) * 1.45, c = Math.cos(u), k = Math.sin(u); m.in(M.all(M.t(Math.cos(a) * k * 2.06, 1.97 + c * 1.54, Math.sin(a) * k * 2.06), M.ry(r() * 6), M.rz(r() * .8 - .4)), m => m.ball(0, 0, 0, .19, .085, .09, ['#FFFFFF', '#FFFDF5', '#F3EEDF'][i % 3], 6, 4)); }
}
/** 榻榻米：一張席子、紙門、坐墊、小桌子，還有一隻在睡覺的貓 */
function tatami(m) {
  m.box(0, 0, -.93, 4.3, .12, .12, C.woodD); m.box(0, 2.1, -.93, 4.3, .14, .14, C.woodD); m.box(0, .12, -.95, 4.1, 2, .04, ['#FFF1CF', 1]); for (let i = 0; i <= 8; i++) m.box(-2.08 + i * .52, .12, -.92, i % 4 ? .045 : .12, 2, .06, C.woodD); for (let i = 1; i < 4; i++) m.box(0, .12 + i * .5, -.92, 4.1, .045, .05, C.woodD);
  m.in(M.all(M.t(0, .36, .1), M.rx(.36)), m => {
    m.box(0, 0, 0, 4.3, .3, 2, '#B9A262', '#C9CF86'); for (let i = 0; i < 43; i++) m.box(-2.1 + i * .1, .3, 0, .045, .012, 1.72, i & 1 ? '#BAC272' : '#D8DC9C'); for (const z of [-1, 1]) { m.box(0, .005, z * .9, 4.32, .32, .22, '#1F6B4C'); for (let i = 0; i < 14; i++) m.box(-1.95 + i * .3, .325, z * .9, .13, .012, .1, '#E8C65A'); }
    m.ball(-1, .4, .02, .72, .12, .6, C.red, 18, 8, .5); m.at(-1, .48, .04, m => { const c = '#F2A24A', d = '#D07F2C'; m.ball(0, .22, 0, .56, .3, .42, c, 16, 10); for (const x of [-.28, -.08, .12]) m.ball(x, .3, 0, .05, .235, .36, d, 8, 8); m.ball(.44, .22, .2, .25, .22, .23, c, 14, 9); for (const z of [.08, .32]) m.lathe(.44, .36, z, [[.09, 0], [0, .17]], d, 6); m.ball(.6, .17, .25, .12, .08, .11, '#FFF6E8', 9, 6); for (const x of [.42, .62]) m.box(x, .24, .425, .09, .02, .02, C.ink); m.tube([[-.5, .14, .1], [-.42, .1, .42], [0, .08, .54], [.26, .08, .5]], .075, c, 7); m.ball(.28, .08, .5, .09, .08, .08, '#FFF6E8', 8, 6); });
    m.in(M.all(M.t(1.05, .3, 0), M.rx(-.36)), m => { for (const a of [.6, 2.5, 3.8, 5.6]) m.cyl(Math.cos(a) * .55, -.12, Math.sin(a) * .36, .06, .06, .6, C.woodD, 7); m.lathe(0, .44, 0, [[.0, 0], [.82, 0], [.82, .1], [0, .1]], C.wood, 26, 1, .72); m.ball(-.22, .72, 0, .26, .2, .24, '#3E7F6B', 14, 9); m.cyl(-.22, .9, 0, .07, .05, .07, '#2C5E4F', 8); m.tube([[.0, .7, 0], [.14, .76, .02], [.2, .86, .03]], .04, '#3E7F6B', 6); m.tube([[-.42, .82, 0], [-.22, 1.12, 0], [-.02, .82, 0]], .025, C.woodL, 5); m.cyl(.42, .54, .14, .09, .12, .18, '#FFFFFF', 12, '#9BBF5A'); });
  });
}
/** 關東煮：鍋子和三支大串；台灣的黑輪條、日本漫畫裡的三角、圓、長條 */
function oden(m) {
  const r = random(29), brown = '#C98545', dark = '#9A5A26'; m.box(0, 0, -.05, 3.9, 1.12, 1.74, C.red, '#8E2A1B'); m.box(0, 1.1, -.05, 4.1, .16, 1.94, '#C9D1D6'); m.box(0, 1.2, -.05, 3.8, .08, 1.62, '#C98A3C', '#DDA04E'); for (const q of [-1, 1]) m.tube([[q * 1.95, .8, -.35], [q * 2.2, .85, -.35], [q * 2.2, .85, .25], [q * 1.95, .8, .25]], .06, C.steel, 6);
  for (const [x, z] of [[-1.5, .35], [.95, .45], [-.3, -.45]]) m.cyl(x, 1.2, z, .32, .32, .2, '#F4E7C2', 16, '#FFF6DC'); for (const [x, z] of [[-.75, .45], [1.55, .1]]) m.ball(x, 1.36, z, .27, .2, .22, '#E9C79A', 12, 8); for (let i = 0; i < 5; i++) m.ball(-1.4 + r() * 2.9, 1.3, -.2 - r() * .4, .17, .15, .17, '#F1D9A8', 9, 6);
  const stick = (x, a, f) => m.in(M.all(M.t(x, 1.2, 0), M.rz(a)), m => { m.cyl(0, -.1, 0, .05, .05, 2.45, '#E6C98F', 7); f(m); });
  stick(-1.05, .16, m => { m.cyl(0, .18, 0, .3, .3, .52, brown, 16, '#E7C48D'); for (let i = 0; i < 3; i++) m.cyl(0, .26 + i * .15, 0, .312, .312, .05, dark, 16); m.ball(0, 1.05, 0, .36, .34, .36, '#F1D9A8', 16, 10); m.prism([[-.46, 1.44], [.46, 1.44], [0, 2.18]], -.16, .16, '#8C8F93'); });
  for (const [x, a] of [[.32, .02], [1.32, -.15]]) stick(x, a, m => { m.ball(0, 1.12, 0, .3, .98, .27, brown, 16, 14, .72); for (let i = 0; i < 4; i++) m.in(M.all(M.t(0, .62 + i * .33, .245), M.rz(.5)), m => m.ball(0, 0, 0, .2, .035, .05, dark, 8, 5)); });
}
/** 計程車，車頭朝右，司機坐在裡面 */
function taxi(m) {
  const y = '#F7C21E', d = '#26323D', r = random(4); for (const x of [-1.3, 1.3]) for (const z of [-.72, .72]) m.in(M.all(M.t(x, .42, z), M.rx(Math.PI / 2)), m => { m.torus(0, 0, 0, .3, .13, d, 20, 8); m.cyl(0, -.1, 0, .22, .22, .2, '#D5DCE0', 14); });
  m.ball(0, .82, 0, 2.2, .44, .88, y, 28, 12, .42); m.box(0, .42, 0, 4.1, .16, 1.62, d); for (const x of [-2.12, 2.12]) m.box(x, .46, 0, .18, .2, 1.6, '#C9D1D6'); m.box(-.15, 1.18, 0, 2.1, .1, 1.3, '#4A3B34'); m.box(-.78, 1.2, 0, .22, .42, 1.2, '#6B4A3C'); m.box(-.02, 1.2, .1, .16, .5, .56, '#6B4A3C');
  for (const z of [-.68, .68]) { m.tube([[1.12, 1.18, z], [.74, 2.26, z * .95]], .07, y, 6); m.tube([[-1.38, 1.18, z], [-1.12, 2.26, z * .95]], .09, y, 6); m.box(-.36, 1.18, z * .98, .1, 1.1, .08, y); m.box(-.2, .55, z * 1.302, .03, .62, .02, '#C99A10'); for (const x of [-.42, .72]) m.box(x, 1.02, z * 1.31, .24, .06, .04, d); }
  m.ball(-.2, 2.32, 0, 1.14, .14, .78, y, 22, 8, .5); m.box(-.2, 2.42, 0, .86, .32, .3, ['#FFF6D8', 1], d); m.tube([[1, 1.22, .1], [.86, 1.42, .1]], .03, d, 5); m.in(M.all(M.t(.84, 1.46, .1), M.rz(.6)), m => m.torus(0, 0, 0, .19, .03, d, 14, 5));
  person(m, .34, .1, r, 1.12, .78, 1.15); m.in(M.all(M.t(.34, 1.98, .1), M.ry(-.42)), m => { m.ball(0, 0, 0, .25, .1, .25, '#2F6FB0', 14, 6); m.box(.24, -.05, 0, .2, .03, .3, d); }); m.tube([[.44, 1.42, .2], [.66, 1.4, .24], [.82, 1.5, .2]], .05, '#F4F0E6', 6); for (const z of [-.52, .52]) { m.ball(2.14, .92, z, .09, .13, .17, ['#FFF6D8', 1], 10, 7); m.ball(-2.14, .92, z, .07, .12, .17, ['#FF4B3A', 1], 9, 6); }
}
