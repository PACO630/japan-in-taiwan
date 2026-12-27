// 每一站的布景。座標：x 往前開（畫面右邊）、z 朝向鏡頭、鐵軌在 z = 0
const LIGHTS = [];      // 晚上的光暈：[位置, 大小, 顏色, 多亮]
const TICK = [];        // 每一格要動的東西：(時間, 引擎)
const glow = (m, p, size, c, a = .5) => LIGHTS.push([M.pt(m, p), size, rgb(c).map(v => v / 255), a]);
/** 用 2D 畫布畫一塊牌子 */
function board(w, h, draw, res = 96) { const c = document.createElement('canvas'); c.width = Math.round(w * res); c.height = Math.round(h * res); const x = c.getContext('2d'); x.scale(res, res); x.textAlign = 'center'; x.textBaseline = 'middle'; draw(x, w, h); return c; }
const type = (x, s, size) => { x.font = `700 ${size}px Sign, "PingFang TC", "Microsoft JhengHei", sans-serif`; return s; };
function shopSign(E, F, m, text, w, h, bg, fg, { size = h * .62, glow = .9, down = false, edge } = {}) {
  E.sign(board(w, h, (x, W, H) => { x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, W, H, Math.min(W, H) * .14); x.fill(); if (edge) { x.strokeStyle = edge; x.lineWidth = Math.min(W, H) * .05; x.beginPath(); x.roundRect(W * .03, W * .03, W - W * .06, H - W * .06, Math.min(W, H) * .1); x.stroke(); } x.fillStyle = fg; type(x, text, size); if (down) [...text].forEach((c, i, a) => x.fillText(c, W / 2, H / 2 + (i - (a.length - 1) / 2) * size * 1.12)); else x.fillText(text, W / 2, H / 2 + size * .04); }), M.mul(F, m), w, h, glow);
}
const lantern = (m, F, x, y, z, k = 1, c = '#E8402E') => { m.lathe(x, y, z, [[.1 * k, -.3 * k], [.24 * k, -.2 * k], [.29 * k, 0], [.24 * k, .2 * k], [.1 * k, .3 * k]], [c, 1], 10); m.cyl(x, y + .28 * k, z, .12 * k, .12 * k, .07 * k, C.ink, 8); m.cyl(x, y - .35 * k, z, .12 * k, .12 * k, .07 * k, C.ink, 8); glow(F, [x, y, z], 1.1 * k, '#FF6A3A', .42); };
const crowd = (m, r, n, x0, x1, z0, z1, k = .95, y = 0) => { for (let i = 0; i < n; i++) person(m, lerp(x0, x1, r()), lerp(z0, z1, r()), r, k * (.9 + r() * .2), y, r() * 6); };

function setStart(E) {
  const F = RAIL.frame(ST.start - 1), m = new Mesh(), r = random(3);
  m.box(0, 0, -2.75, 25, .86, 2.7, '#C6C1B5', '#E3DED1'); m.box(0, .86, -1.62, 25, .04, .22, '#F5C63A'); m.box(0, .4, -1.42, 25, .3, .06, '#A9A498');
  // 木造候車亭
  m.at(-5.2, .86, -3, m => { for (const x of [-3.2, -1.07, 1.07, 3.2]) { m.box(x, 0, -.9, .2, 2.5, .2, C.woodD); m.box(x, 0, .55, .18, 2.5, .18, C.woodD); } m.box(0, 0, -.95, 6.5, 1.05, .1, C.wood); m.box(0, 1.05, -.95, 6.5, 1.1, .06, ['#FFF1CF', 1]); for (let i = 0; i <= 8; i++) m.box(-3.2 + i * .8, 1.05, -.9, .06, 1.1, .08, C.woodD); m.box(0, .38, -.5, 4.6, .1, .5, C.woodL); for (const x of [-1.9, 0, 1.9]) m.box(x, 0, -.5, .1, .4, .4, C.woodD);
    slope(m, [-4, 2.35, 1.35], [4, 2.35, 1.35], [3.7, 3.45, -.25], [-3.7, 3.45, -.25], C.tile, 17); slope(m, [4, 2.35, -1.75], [-4, 2.35, -1.75], [-3.7, 3.45, -.25], [3.7, 3.45, -.25], C.tile, 17); m.box(0, 3.4, -.25, 7.7, .24, .34, shade(C.tile, -.12)); });
  m.at(-.7, .86, -3.55, m => { m.box(0, 0, 0, 1.05, 2, .75, '#2E78C2'); m.box(0, .95, .39, .85, .85, .03, ['#EAF6FF', 1]); for (let i = 0; i < 12; i++) m.box(-.3 + (i % 4) * .2, 1.05 + Math.floor(i / 4) * .27, .41, .11, .18, .04, ['#E0472E', '#F2B632', '#57A56B', '#8A5FB0'][i % 4]); m.box(0, .3, .39, .6, .2, .03, '#1E3F63'); });
  for (const x of [2.6, 9.4]) { m.box(x, .86, -3.7, .13, 3, .13, C.dark); m.box(x, 3.78, -3.4, .12, .1, .7, C.dark); m.ball(x, 3.72, -3.05, .17, .15, .17, C.lamp, 8, 6); glow(F, [x, 3.7, -3], 1.7, '#FFD98A', .4); }
  for (const x of [5.4, 7.4]) m.box(x, .86, -3.4, .1, 1.35, .1, C.dark);
  crowd(m, r, 9, -9, 11, -2.3, -3.3, 1, .86); for (const [x, z, k] of [[-13.4, -5, 1.3], [12.9, -4.6, 1.2], [4.3, -5, 1.05], [-10.6, -5.2, 1]]) tree(m, x, 0, z, k, 'palm', r);
  for (let i = 0; i < 12; i++) tree(m, -16 + r() * 34, 0, 4.2 + r() * 2.4, .32 + r() * .22, 'round', r); E.add(m, { M: F });
  E.sign(board(3, 1.15, (x, w, h) => { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(0, 0, w, h, .08); x.fill(); x.fillStyle = C.red; x.fillRect(0, h * .62, w, h * .13); x.fillStyle = C.ink; type(x, '', .44); x.fillText('Taiwan', w / 2, h * .33); type(x, '', .16); x.fillText('Food', w * .85, h * .88); }, 160), M.mul(F, M.t(6.4, 1.75, -3.33)), 3, 1.15);
}

function setFood(E) {
  const F = RAIL.frame(ST.food), m = new Mesh(), r = random(8); 
  m.box(0, 0, -6.1, 25, .3, 7, '#D9CDB4', '#F2E8D3'); for (let i = 0; i < 24; i++) m.box(-12 + i * 1.04, .3, -2.75, .5, .03, .22, i & 1 ? C.red : '#FFFFFF');
  m.at(-8.7, .3, -6, m => sushiSet(m), .12, 1.02); m.at(-2.9, .3, -6, m => ramenBowl(m), 0, .98); m.at(3.3, .3, -6.3, m => riceBowl(m), 0, 1.32); m.at(9.7, .3, -6, m => onigiri(m), -.14, 1.02);
  m.at(-2.55, 4.75, -5.6, m => ramenLift(m), .25, .72);
  crowd(m, r, 17, -12, 12, -3, -3.6, .88, .3); for (const x of [-12, -5.9, 6.9, 12.1]) tree(m, x, .25, -8.8, .85, 'round', r); E.add(m, { M: F });
  TICK.push((t, e) => { steam(e, F, [-2.9, 2.6, -6], 1.5, t, 7); steam(e, F, [3.3, 4.6, -6.6], 1.6, t + 2, 7, .26); });
}
/** 熱氣：一團一團往上飄、變大、變淡 */
function steam(E, F, p, w, t, n, a = .34, k = 1) { for (let i = 0; i < n; i++) { const q = (t * .16 + i / n) % 1, s = i * 2.4; E.dot(M.pt(F, [p[0] + Math.sin(s) * w * .7 + Math.sin(t * .7 + s) * .25 * k, p[1] + q * 3.6 * k, p[2] + Math.cos(s) * w * .5]), (.45 + q * 1.05) * k, [1, 1, 1], a * Math.sin(Math.min(1, q * 1.25) * Math.PI), 1, 0); } }

function setWhere(E) {
  const F = RAIL.frame(ST.where), m = new Mesh(), r = random(21); m.box(0, 0, -7, 27, .22, 9, '#CFC9BC', '#E6E0D2');
  // 百貨公司＋摩天輪
  m.at(-8.8, .2, -7.8, m => { m.box(0, 0, 0, 7.4, 1.7, 5, '#F4EFE4'); m.box(0, .15, 2.52, 6.6, 1.25, .06, ['#BFE3EE', 1]); for (let i = 0; i < 7; i++) m.box(-3.3 + i * 1.1, .15, 2.56, .1, 1.25, .08, '#8FA3AD'); m.box(0, 1.7, .05, 7.8, .3, 5.3, C.red); m.box(0, 2, 0, 7, 3.6, 4.6, ['#8FC7DA', .85]); for (let i = 0; i <= 7; i++) m.box(-3.5 + i, 2, 2.32, .1, 3.6, .08, '#F4F8FA'); for (let i = 1; i < 4; i++) m.box(0, 2 + i * .9, 2.32, 7, .07, .08, '#F4F8FA'); m.box(0, 5.6, 0, 7.3, .28, 4.9, '#F4EFE4'); for (const s of [-1, 1]) m.tube([[s * 1.3, 5.8, .55], [0, 9.3, .45]], .11, '#F4F8FA', 6), m.tube([[s * 1.3, 5.8, -.55], [0, 9.3, -.45]], .11, '#F4F8FA', 6); });
  const W = new Mesh(), cab = ['#E0472E', '#F2B632', '#3F86C9', '#57A56B', '#EE8FA8', '#F4F0E6']; for (const z of [-.3, .3]) { const p = []; for (let i = 0; i <= 32; i++) { const a = i / 32 * TAU; p.push([Math.cos(a) * 2.7, Math.sin(a) * 2.7, z]); } W.tube(p, .07, ['#FFFFFF', .7], 5); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI, c = Math.cos(a) * 2.7, s = Math.sin(a) * 2.7; W.tube([[-c, -s, z], [c, s, z]], .035, '#DDE5E9', 4); } } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; W.ball(Math.cos(a) * 2.7, Math.sin(a) * 2.7, 0, .36, .36, .36, [cab[i % 6], .6], 8, 6); }
  const wheel = E.add(W, { M: F }), hub = M.all(F, M.t(-8.8, 9.5, -7.8)); TICK.push(t => { wheel.M = M.mul(hub, M.rz(-t * .16)); });
  shopSign(E, F, M.t(-8.8, 3.35, -5.38), 'SHOPPING', 5.2, 1.05, '#FFFFFF', C.red, { size: .72 }); glow(F, [-8.8, 4, -5], 4, '#BFE6FF', .3);
  // 夜市
  [['章魚燒', '#E0472E', -2.95], ['壽司', '#2F6FB0', -.05], ['拉麵', '#E99B25', 2.85]].forEach(([t, c, x], i) => { m.at(x, .2, -4.9, m => { m.box(0, 0, 0, 2.3, .95, 1.1, C.woodL, '#E9CFA0'); m.box(0, .1, .57, 2.1, .7, .04, c); for (const a of [-1.15, 1.15]) for (const z of [-.75, .75]) m.box(a, 0, z, .09, 2.55, .09, '#E9E4D8'); for (let k = 0; k < 8; k++) m.quad([-1.4 + k * .35, 2.35, 1.35], [-1.05 + k * .35, 2.35, 1.35], [-1.05 + k * .35, 2.95, -.9], [-1.4 + k * .35, 2.95, -.9], k & 1 ? '#FFFFFF' : c), m.quad([-1.4 + k * .35, 2.05, 1.36], [-1.05 + k * .35, 2.05, 1.36], [-1.05 + k * .35, 2.35, 1.35], [-1.4 + k * .35, 2.35, 1.35], k & 1 ? '#FFFFFF' : c); person(m, .1, -.45, r, 1.05, 0, 0); for (let k = 0; k < 5; k++) m.ball(-.8 + k * .4, 1.02, .1, .15, .12, .15, ['#C97A2B', '#FF8A4C', '#FBE08E'][i], 7, 5); });
    lantern(m, F, x - .95, 1.85, -3.55, .85); lantern(m, F, x + .95, 1.85, -3.55, .85); shopSign(E, F, M.t(x, 3.05, -4.6), t, 2.2, .82, c, '#FFFFFF', { size: .58, edge: '#FFFFFF' }); glow(F, [x, 1.9, -4.2], 2.4, '#FFC56A', .35); });
  for (let k = 0; k < 2; k++) { const p = [], z = -2.9 - k * 4.4; for (let i = 0; i <= 26; i++) { const t = i / 26, q = (t * 3) % 1; p.push([lerp(-4.6, 4.5, t), 4.35 - Math.sin(q * Math.PI) * .42, z]); if (i % 2) { m.ball(p[i][0], p[i][1] - .12, z, .1, .12, .1, [['#FFD98A', '#FFB36B', '#FFE9BD'][i % 3], 1], 6, 5); } } m.tube(p, .02, C.ink, 3); for (const x of [-4.6, 4.5]) m.box(x, .2, z, .12, 4.2, .12, C.dark); }
  // 學校
  m.at(9.4, .2, -8, m => { m.box(0, 0, 0, 7.6, 4.4, 3, '#F6EBD6'); for (let f = 0; f < 3; f++) { m.box(0, f * 1.45 + .3, 1.52, 7.2, .8, .06, ['#8CB9CB', .7]); m.box(0, f * 1.45 + 1.28, 1.62, 7.6, .16, .3, '#FFFFFF'); } for (let i = 0; i <= 7; i++) m.box(-3.72 + i * 1.063, 0, 1.6, .2, 4.4, .26, '#B7543C'); m.box(0, 4.4, 0, 7.9, .25, 3.3, '#FFFFFF'); m.box(0, 0, .55, 2, 6.2, 2.7, '#B7543C'); m.box(0, 6.2, .55, 2.3, .22, 3, '#FFFFFF'); m.prism([[-1.2, 6.4], [1.2, 6.4], [0, 7.4]], -.75, 1.9, '#5A6B7A'); m.in(M.all(M.t(0, 5.25, 1.92), M.rx(Math.PI / 2)), m => { m.cyl(0, 0, 0, .62, .62, .06, '#26323D', 22); m.cyl(0, .05, 0, .54, .54, .05, ['#FFFFFF', .9], 22); m.box(0, .1, -.16, .07, .03, .36, C.ink); m.box(.13, .1, .02, .3, .03, .07, C.ink); }); m.box(0, 0, 1.95, 1.2, 1.5, .1, '#5B3A28'); m.box(3.3, 0, 4, .09, 4.9, .09, '#DDE5E9'); });
  shopSign(E, F, M.t(9.4, 2.35, -6.07), 'SCHOOL', 1.75, .5, '#FFFFFF', '#B7543C', { size: .34, glow: .5 }); for (const x of [6.3, 12.6]) tree(m, x, .2, -5, .95, 'round', r); crowd(m, r, 16, -5, 5, -2.5, -3.3, .95, .2); crowd(m, r, 6, 7, 12, -3.2, -4.6, .95, .2); crowd(m, r, 5, -12, -6, -3.4, -4.6, .95, .2); E.add(m, { M: F });
}

function setRamen(E) {
  const F = RAIL.frame(ST.ramen), m = new Mesh(), r = random(31); m.box(0, 0, -6.5, 17, .2, 8, '#CFC9BC', '#E6E0D2');
  m.at(0, .2, -7, m => { m.box(0, 0, 0, 7.2, 3.3, 4.6, C.wood); for (let i = 0; i < 15; i++) m.box(-3.5 + i * .5, 0, 2.32, .07, 3.3, .06, C.woodD); m.box(0, .1, 2.35, 3.8, 2, .06, ['#FFE2A6', 1]); for (let i = 0; i < 5; i++) m.box(-1.9 + i * .95, .1, 2.4, .09, 2, .07, C.woodD); for (let i = 0; i < 5; i++) m.box(-1.52 + i * .76, 1.35, 2.75, .7, .95, .04, '#C93A27'); m.tube([[-2.1, 2.34, 2.75], [2.1, 2.34, 2.75]], .06, C.woodL, 6); slope(m, [-4.2, 2.75, 3.6], [4.2, 2.75, 3.6], [3.9, 3.45, 2.2], [-3.9, 3.45, 2.2], C.tile, 19, .1); m.box(0, 3.3, 0, 7.6, .25, 5, C.woodD, '#8C6245'); });
  for (const x of [-2.9, 2.9]) lantern(m, F, x, 2, -3.9, 1.35); m.at(0, 3.75, -7, m => ramenBowl(m), 0, 1.5); crowd(m, r, 8, -6, 6, -2.4, -3.4, .95, .2); for (const x of [-6.6, 6.8]) tree(m, x, .2, -6, 1.1, 'round', r); E.add(m, { M: F });
  const L = new Mesh(); ramenLift(L); const lift = E.add(L, { M: F }); TICK.push((t, e) => { const y = 1.15 + Math.sin(t * .9) * .42; lift.M = M.all(F, M.t(1.15, 3.75 + (2.7 + y) * 1.5, -7.7), M.s(1.5), M.ry(.42)); steam(e, F, [0, 7, -6.2], 2.9, t, 13, .24, 1.5); });
}

/** 台南林百貨：1932 年開幕，有電梯，頂樓有神社；旁邊留一間木造老房子 */
function setHouse(E) {
  const F = RAIL.frame(ST.house), m = new Mesh(), r = random(41), X = 5, W = 8.4, D = 5.6, FL = 1.56, T = '#D9B98A', B = '#F0DFC0', K = '#A67C52', z = -8; m.box(.5, 0, -7, 25, .16, 9.6, '#BFB7A8', '#D8D1C3');
  m.at(-6.2, .1, -7.8, m => japaneseHouse(m, { w: 8, d: 4.4, h: 2.3, shut: ['wood', 0, 'open', 0, 0, 0, 'wood'] })); pine(m, -11, -4.8, 1.15); stoneLantern(m, -2.2, -4.4, 1);
  m.at(X, .16, z, m => {
    m.box(0, 0, 0, W, FL * 5, D, T); m.box(0, .05, D / 2 + .02, W - .7, 1.2, .06, ['#FFE2A6', 1]);
    for (let i = 0; i <= 5; i++) m.box(-W / 2 + .24 + i * (W - .48) / 5, 0, D / 2 + .12, .42, FL * 5, .3, B);                            // 直的柱子
    for (let f = 1; f <= 5; f++) m.box(0, f * FL - .13, D / 2 + .14, W + .2, .22, .42, f === 5 ? K : B); m.box(0, FL - .02, D / 2 + .55, W + .3, .13, 1.2, K);
    for (let f = 1; f < 5; f++) for (let i = 0; i < 5; i++) { const x = -W / 2 + .24 + (i + .5) * (W - .48) / 5, y = f * FL + .22, on = r() < .62; if (f < 4) { m.box(x, y, D / 2 + .03, .92, .98, .06, on ? ['#FFE7B0', 1] : ['#5E7F8F', .9]); m.box(x, y, D / 2 + .08, .06, .98, .04, K); m.box(x, y + .5, D / 2 + .08, .92, .05, .04, K); } else m.in(M.all(M.t(x, y + .5, D / 2), M.rx(Math.PI / 2)), m => { m.cyl(0, 0, 0, .5, .5, .07, B, 20); m.cyl(0, .05, 0, .39, .39, .05, on ? ['#FFE7B0', 1] : ['#5E7F8F', .9], 20); }); }
    for (const q of [-1, 1]) for (let f = 1; f < 5; f++) for (let i = 0; i < 3; i++) m.box(q * W / 2, f * FL + .22, -1.7 + i * 1.6, .06, .95, .9, r() < .5 ? ['#FFE7B0', 1] : ['#5E7F8F', .9]);
    m.box(0, FL * 5, 0, W + .3, .14, D + .3, B); for (const q of [-1, 1]) { m.box(0, FL * 5 + .1, q * D / 2, W + .3, .42, .16, T); m.box(q * W / 2, FL * 5 + .1, 0, .16, .42, D + .3, T); }
    m.at(.7, FL * 5 + .12, .9, m => torii(m, .56, '#A39C8C', '#7F796C')); m.at(.7, FL * 5 + .12, -1, m => { m.box(0, 0, 0, 1.2, .3, 1, C.stone); m.box(0, .3, 0, .85, .75, .7, C.woodL); m.box(0, .3, .36, .4, .55, .04, C.woodD); m.prism([[-.75, 1], [.75, 1], [0, 1.55]], -.55, .55, C.tile); }); stoneLantern(m, 0, 1.4, .01); for (const x of [-3.2, -2.1, 3.1]) m.ball(x, FL * 5 + .55, .9, .5, .5, .5, '#5FAE62', 9, 7);
    // 電梯井：玻璃的，看得到裡面在上下
    m.box(W / 2 + .95, 0, .7, 1.75, .3, 2, K); m.box(W / 2 + .95, FL * 5 - .1, .7, 1.75, .34, 2, K); for (const a of [-.8, .8]) for (const b of [-.9, .9]) m.box(W / 2 + .95 + a, 0, .7 + b, .12, FL * 5, .12, K); for (let f = 1; f < 5; f++) m.box(W / 2 + .95, f * FL, 1.62, 1.7, .08, .08, K); m.box(W / 2 + .95, .3, -.2, 1.6, FL * 5 - .4, .06, ['#9CC7D6', .85]);
  });
  for (const x of [-9.8, -3.2, 1.2, 12.2]) { m.box(x, .1, -2.7, .12, 3, .12, C.dark); m.ball(x, 3.2, -2.7, .2, .2, .2, C.lamp, 8, 6); glow(F, [x, 3.2, -2.6], 1.8, '#FFD98A', .5); } for (const [x, k] of [[-13, 1.4], [13.4, 1.3]]) tree(m, x, .1, -8, k, 'palm', r);
  crowd(m, r, 15, .4, 9.6, -2.9, -4.4, .95, .16); crowd(m, r, 5, -9, -2, -3, -4.2, .95, .16); E.add(m, { M: F }); glow(F, [X, 1.2, -4.6], 4.2, '#FFCF87', .34); glow(F, [-6, 1.6, -5.2], 3, '#FFB85A', .28);
  shopSign(E, F, M.t(X, 1.62, -3.9), '林百貨', 3.3, .92, '#FFFFFF', C.red, { size: .68, edge: C.red });
  const c = new Mesh(), q = random(5); c.box(0, 0, 0, 1.36, 1.5, 1.5, ['#FFE9BD', 1], C.woodD); c.box(0, 0, .77, 1.44, .12, .06, C.red); c.box(0, 1.42, .77, 1.44, .12, .06, C.red); person(c, -.3, .95, q, .72, .1); person(c, .34, .95, q, .72, .1); const lift = E.add(c, { M: F });
  TICK.push(t => { const k = (t * .11) % 2, u = k < 1 ? k : 2 - k; lift.M = M.mul(F, M.t(X + W / 2 + .95, .5 + ramp(u, .12, .88) * FL * 3, z + .7)); });
}

function setThree(E) {
  const F = RAIL.frame(ST.three), m = new Mesh(), r = random(51); m.box(0, 0, -6.8, 29, .16, 9.4, '#B9A98A', '#D2C7AC');
  const X = [-9.3, 0, 9.3];
  m.at(X[0], .1, -7.2, m => japaneseHouse(m, { w: 6.4, d: 3.9, h: 2.2, shut: [0, 0, 'open', 'open', 0, 0], roof: '#4F6E68' })); m.at(X[1], .1, -7.2, m => japaneseHouse(m, { w: 6.4, d: 3.9, h: 2.2, shut: ['wood', 'open', 'open', 'open', 0, 'wood'] })); m.at(X[2], .1, -7.2, m => japaneseHouse(m, { w: 6.4, d: 3.9, h: 2.2, shut: [0, 'open', 'open', 'open', 'open', 0], roof: '#6B5A56' }));
  // 博物館：兩面掛旗、展示櫃
  for (const q of [-1, 1]) { m.box(X[0] + q * 3.5, .1, -3.9, .12, 3.6, .12, C.dark); m.box(X[0] + q * 3.12, 1.2, -3.9, .7, 2.3, .04, q < 0 ? C.red : '#2F6FB0'); m.box(X[0] + q * 3.12, 1.9, -3.87, .4, .4, .03, '#FFFFFF'); } m.at(X[0], .1, -3.4, m => { m.box(0, 0, 0, 1.3, .8, .8, '#F4F0E6'); m.box(0, .8, 0, 1.15, .7, .65, ['#CFE9F0', .5]); m.lathe(0, .82, 0, [[.1, 0], [.22, .15], [.24, .3], [.1, .45], [.14, .55]], '#3F78B5', 10); });
  // 咖啡店：遮陽傘、桌椅、大咖啡杯
  for (const [x, c] of [[-1.9, C.red], [1.9, '#F4F0E6']]) m.at(X[1] + x, .1, -3.3, m => { m.cyl(0, 0, 0, .05, .05, 2.2, '#EDE7DA', 6); m.lathe(0, 1.75, 0, [[1.15, 0], [.6, .34], [0, .55]], c, 10); m.cyl(0, .68, 0, .48, .48, .06, C.woodL, 12); m.lathe(.15, .74, .1, [[.07, 0], [.09, .12]], '#FFFFFF', 8); for (const q of [-.8, .8]) m.cyl(q, 0, 0, .2, .2, .42, C.wood, 8); person(m, -.8, 0, r, .85, .3, 1); person(m, .8, 0, r, .85, .3, 4); });
  m.at(X[1] - 1.7, 5.75, -7.1, m => { m.lathe(0, 0, 0, [[.45, 0], [.62, .1], [.85, .7], [.88, 1.05], [.8, 1.05], [.76, .85]], '#FFFFFF', 22); m.disc(0, .9, 0, .79, '#7A4A2B', 20); m.disc(.05, .91, .05, .4, '#E9CBA0', 14); const p = []; for (let i = 0; i <= 10; i++) { const a = -1.3 + i / 10 * 2.6; p.push([.8 + Math.cos(a) * .36, .55 + Math.sin(a) * .36, 0]); } m.tube(p, .09, '#FFFFFF', 6); });
  // 文化空間：小舞台、三味線聽眾、燈籠
  m.at(X[2], .1, -3.5, m => { m.box(0, 0, 0, 3.6, .32, 1.5, C.wood, C.woodL); person(m, -.7, 0, r, 1, .32); person(m, .7, 0, r, 1, .32); for (const q of [-.7, .7]) m.in(M.all(M.t(q, .95, .24), M.rz(.9)), m => { m.box(0, -.12, 0, .26, .26, .1, '#F4F0E6'); m.box(0, .1, 0, .06, .9, .06, C.woodD); }); }); { const p = []; for (let i = 0; i <= 18; i++) { const t = i / 18, y = 3.3 - Math.sin(((t * 2) % 1) * Math.PI) * .35; p.push([X[2] - 3.5 + t * 7, y, -3.7]); } m.tube(p, .02, C.ink, 3); for (const i of [2, 5, 7, 11, 13, 16]) lantern(m, F, p[i][0], p[i][1] - .38, -3.7, .72, i % 3 === 1 ? '#FFF0D0' : '#E8402E'); for (const q of [-3.5, 3.5]) m.box(X[2] + q, .1, -3.7, .11, 3.3, .11, C.dark); }
  for (const x of [-4.65, 4.65]) { pine(m, x, -5, 1); stoneLantern(m, x + .3, -3.2, .8); } for (const x of X) glow(F, [x, 1.8, -5], 3, '#FFB85A', .3); crowd(m, r, 4, X[0] - 2, X[0] + 2, -2.2, -2.8); crowd(m, r, 5, X[2] - 2, X[2] + 2, -1.9, -2.5, .85); for (const x of [-13.6, 13.7]) tree(m, x, .1, -8, 1.4, 'palm', r); E.add(m, { M: F });
  TICK.push((t, e) => steam(e, F, [-1.7, 6.7, -7.1], .3, t, 4, .4, .5));
}

const HOT = ['#FFE3A3', '#FFF3D0', '#BFE6FF', '#FFC9DE'];
/** 市區大樓：一格一格的窗，晚上有的亮有的暗 */
function tower(m, x, z, w, h, d, c, r, lit = .55) { m.box(x, 0, z, w, h, d, c, shade(c, .1)); const n = Math.max(2, Math.round(w / .85)), f = Math.floor((h - 1.2) / 1.05); for (let i = 0; i < n; i++) for (let j = 0; j < f; j++) { const on = r() < lit; m.box(x - w / 2 + (i + .5) * w / n, .95 + j * 1.05, z + d / 2, w / n - .3, .62, .05, on ? [HOT[Math.floor(r() * 4)], 1] : ['#3D5063', .9]); } const s = Math.max(1, Math.round(d / 1.1)); for (const q of [-1, 1]) for (let i = 0; i < s; i++) for (let j = 0; j < f; j++) if (r() < .7) m.box(x + q * w / 2, .95 + j * 1.05, z - d / 2 + (i + .5) * d / s, .05, .62, d / s - .35, r() < lit ? [HOT[Math.floor(r() * 4)], 1] : ['#3D5063', .9]); m.box(x + w * .2, h, z, w * .3, .7, d * .4, shade(c, -.1)); m.box(x - w * .25, h, z - d * .1, .08, 1.8, .08, C.dark); }
const NEON = { ANIME: ['#FF5C9A', x => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, q = i & 1 ? .2 : .62; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.fill(); }], MUSIC: ['#4CC9FF', x => { x.beginPath(); x.ellipse(-.3, .42, .2, .15, -.3, 0, TAU); x.ellipse(.36, .3, .2, .15, -.3, 0, TAU); x.fill(); x.lineWidth = .1; x.beginPath(); x.moveTo(-.13, .4); x.lineTo(-.13, -.5); x.lineTo(.52, -.62); x.lineTo(.52, .28); x.stroke(); x.fillRect(-.13, -.56, .65, .2); }], GAMES: ['#7CF29A', x => { x.beginPath(); x.roundRect(-.68, -.34, 1.36, .72, .32); x.fill(); x.globalCompositeOperation = 'destination-out'; x.fillRect(-.44, -.05, .34, .11); x.fillRect(-.325, -.165, .11, .34); x.beginPath(); x.arc(.24, .08, .085, 0, TAU); x.arc(.44, -.08, .085, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over'; }], TV: ['#FFC53D', x => { x.lineWidth = .13; x.beginPath(); x.roundRect(-.62, -.34, 1.24, .88, .14); x.stroke(); x.beginPath(); x.moveTo(-.34, -.72); x.lineTo(0, -.36); x.lineTo(.34, -.72); x.stroke(); }] };
function neon(E, F, m, word, w, h) {
  const [c, icon] = NEON[word]; E.sign(board(w, h, (x, W, H) => { x.fillStyle = '#141228'; x.beginPath(); x.roundRect(.05, .05, W - .1, H - .1, .22); x.fill(); x.lineJoin = 'round'; for (const [b, l, k] of [[.32, .1, c], [.1, .07, '#fff']]) { x.shadowColor = c; x.shadowBlur = b * 96; x.strokeStyle = k; x.lineWidth = l; x.beginPath(); x.roundRect(.22, .22, W - .44, H - .44, .16); x.stroke(); } x.fillStyle = x.strokeStyle = c; x.shadowBlur = 26; x.save(); x.translate(W / 2, H * .3); x.scale(H * .27, H * .27); icon(x); x.restore(); type(x, word, 1); const size = Math.min(1.15, (W - .9) / x.measureText(word).width); type(x, word, size); x.shadowBlur = 40; x.fillText(word, W / 2, H * .71); x.shadowBlur = 0; x.fillStyle = '#FFFFFF'; x.globalAlpha = .82; x.fillText(word, W / 2, H * .71); }, 128), M.mul(F, m), w, h, -1); const p = M.pt(m, [0, h / 2, .3]); glow(F, p, 5.2, c, .5);
}
function setPop(E) {
  const F = RAIL.frame(ST.pop), m = new Mesh(), r = random(61); m.box(3, 0, -8.4, 52, .14, 13.4, '#6A7078', '#7B828A'); m.box(3, .14, -2.4, 52, .1, 1, '#C9CDD0'); for (let i = 0; i < 9; i++) m.box(-3.4 + i * .62, .15, -4.2, .36, .02, 2.2, '#F3F5F6');
  const row = [[-14.8, 10.4, 5.2, '#8C93A8'], [-9, 12.6, 5.6, '#A78F96'], [-2.9, 15.4, 5.8, '#7F8FA6'], [3.4, 11.4, 5.6, '#A59C8B'], [9.5, 14, 5.8, '#8A86A6']]; row.forEach(([x, h, w, c]) => tower(m, x, -9.3, w, h, 4.6, c, r)); [[-12, 17, 5], [-5.6, 20, 5.5], [1, 18.5, 5], [6.8, 21.5, 5], [-18, 14.5, 5]].forEach(([x, h, w]) => tower(m, x, -14, w, h, 4, '#6D7690', r, .42));
  neon(E, F, M.t(-9, 3.5, -6.72), 'MUSIC', 4.8, 3); neon(E, F, M.t(-2.9, 5.5, -6.72), 'GAMES', 4.8, 3); neon(E, F, M.t(3.4, 3.5, -6.72), 'ANIME', 4.8, 3); neon(E, F, M.t(9.5, 5.5, -6.72), 'TV', 4.8, 3);
  [['カラオケ', '#E8357A', -5.95, 5.1, 3.4], ['アニメ', '#2E7BE0', .45, 8.6, 3], ['拉麵', '#E0472E', 6.45, 6.4, 2.2], ['電影', '#F2A51E', -12, 6.2, 2.4]].forEach(([t, c, x, y, h]) => { shopSign(E, F, M.t(x, y - h / 2, -6.3), t, .92, h, c, '#FFFFFF', { size: .66, glow: 1, down: true, edge: '#FFFFFF' }); glow(F, [x, y, -6.1], 2.2, c, .4); });
  for (const [x, c] of [[-9, '#E0472E'], [-2.9, '#2F6FB0'], [3.4, '#F2B632'], [9.5, '#57A56B']]) { m.box(x, .3, -6.95, 4.8, 2, .1, ['#FFEFC4', 1]); m.box(x, 2.4, -6.6, 5.2, .28, 1.1, c); glow(F, [x, 1.4, -6], 2.6, '#FFDFA0', .28); } crowd(m, r, 34, -13, 13, -2.7, -5.8, .95, .14); for (const x of [-13.4, -6.6, .6, 7.4, 13.4]) { m.box(x, .1, -2.3, .12, 3.4, .12, C.dark); m.ball(x, 3.55, -2.3, .2, .2, .2, C.lamp, 8, 6); glow(F, [x, 3.5, -2.2], 1.8, '#FFD98A', .5); } E.add(m, { M: F });
}
/** 大螢幕：網頁裡的動畫會貼在這塊板子上 */
const TV = { w: 16, h: 9, y: 4.2, z: -7 };
// 大螢幕上的動畫畫面：[顏色, 形狀]，座標 960×540
const ANIME = [
  ['#fff', 'M560 372c-40 0-62-22-58-52 4-26 28-38 50-34 0-44 34-72 74-66 14-46 60-72 106-58 40 12 62 46 60 84 40-8 76 14 80 52 4 40-24 74-68 74z'],
  ['#D9EEF8', 'M618 372c-20-40 10-76 48-70 6-40 50-58 82-34 32-10 66 8 68 40 30 2 48 28 40 64z'],
  ['#fff', 'M40 392c-34 0-44-40-14-54-2-38 40-58 70-38 22-38 82-36 98 6 40-10 70 20 62 54 24 4 26 32 4 32z'],
  ['#D9EEF8', 'M80 392c-8-28 18-46 42-38 14-30 60-28 72 2 26-4 44 14 40 36z'],
  ['#3D8FBF', 'M0 392h960v30H0z'],
  ['#76B764', 'M0 418h960v122H0z'],
  ['#5B9F55', 'M0 418h960v10H0z'],
  ['#B9AE9C', 'M0 418h960v7H0z'],
  ['#75828A', 'M0 414h960v5H0z'],
  ['#D8CDB8', 'M356 540 440 425h110l150 115z'],
  ['#fff', 'M356 540 440 425h8L372 540zM684 540 542 425h8l150 115z'],
  ['#F5C63A', 'M758 540V160h14v380z'],
  ['#26323D', 'M758 200h14v34h-14zm0 68h14v34h-14zm0 68h14v34h-14zm0 68h14v34h-14zm0 68h14v34h-14z'],
  ['#F5C63A', 'm716 128 12-12 82 82-12 12zM798 116l12 12-82 82-12-12z'],
  ['#26323D', 'M712 226h106v44H712z'],
  ['#FF4B3A', 'M722 248a16 16 0 1 0 32 0a16 16 0 1 0 -32 0z'],
  ['#5A2322', 'M776 248a16 16 0 1 0 32 0a16 16 0 1 0 -32 0z'],
  ['#fff', 'M268 540v-58l24-26h84l26 26v58z'],
  ['#DCE8F0', 'M286 540v-52l-18-6v58zm98 0v-52l18-6v58z'],
  ['#274E86', 'M284 462h100l10 62q-60 26-120 0z'],
  ['#fff', 'M279 508q55 22 110 0l1 7q-56 23-112 0z'],
  ['#F0C6A4', 'M316 436h36v32q-18 14-36 0z'],
  ['#3B2A3E', 'M334 268c-62 0-96 44-96 102 0 44 8 78 26 100 14-6 22-4 34 0 20 8 52 8 72 0 12-4 20-6 34 0 18-22 26-56 26-100 0-58-34-102-96-102z'],
  ['#57405B', 'M250 362c4-44 32-78 80-80-34 14-54 44-58 92-2 30 2 58 12 84-10-2-14 0-20 4-12-26-18-60-14-100z'],
  ['#7A5C80', 'M286 306q46-28 98 0l-4 13q-46-23-90 0z'],
  ['#3B2A3E', 'M404 372c22 26 30 62 58 78-22 12-46 4-60-14z'],
  ['#57405B', 'M396 408c18 24 24 50 46 66-22 6-40-4-52-22z'],
  ['#E0472E', 'M296 288q-26-26-44-8-4 20 32 22-28 14-20 32 22 8 42-30z'],
  ['#B93420', 'M285 297a11 11 0 1 0 22 0a11 11 0 1 0 -22 0z'],
  ['#FFC4D3', 'M120 90q14-12 24 4-12 14-24-4z'],
  ['#FFC4D3', 'M470 150q14-12 24 4-12 14-24-4z'],
  ['#FFC4D3', 'M640 60q14-12 24 4-12 14-24-4z'],
  ['#FFC4D3', 'M860 210q14-12 24 4-12 14-24-4z'],
  ['#FFC4D3', 'M210 210q14-12 24 4-12 14-24-4z'],
];
function setScreen(E) {
  const F = RAIL.frame(ST.screen), m = new Mesh(), r = random(71); m.box(2, 0, -9.6, 40, .14, 15, '#6A7078', '#7B828A'); tower(m, -12.4, -10, 5.6, 12, 4.6, '#8C93A8', r); tower(m, 12.6, -10, 5.8, 13.4, 4.6, '#A78F96', r); m.box(0, 0, -9.4, 18.6, 15.2, 4.4, '#5F6880', '#737D96'); tower(m, -6, -14.6, 6, 18.5, 4, '#6D7690', r, .42); tower(m, 5, -15, 7, 20, 4, '#6D7690', r, .42);
  m.box(0, TV.y - .3, TV.z - .12, TV.w + .6, TV.h + .6, .2, '#12131C'); for (let i = 0; i < 7; i++) m.box(-7.8 + i * 2.6, .25, -7.15, 2.2, 2.5, .1, ['#FFEFC4', 1]); m.box(0, 2.95, -6.8, 18.8, .3, 1, C.red); for (let i = 0; i < 9; i++) m.ball(-8.6 + i * 2.15, 2.8, -6.25, .13, .13, .13, C.lamp, 6, 5); crowd(m, r, 40, -10, 10, -2.6, -5.8, 1, .14); for (const x of [-10.4, 10.4]) { m.box(x, .1, -2.3, .12, 3.4, .12, C.dark); m.ball(x, 3.55, -2.3, .2, .2, .2, C.lamp, 8, 6); glow(F, [x, 3.5, -2.2], 1.8, '#FFD98A', .5); } E.add(m, { M: F }); glow(F, [0, TV.y + 4.5, TV.z + 1], 13, '#7FB8FF', .22);
  E.sign(board(TV.w, TV.h, (x, w) => { x.scale(w / 960, w / 960); const g = x.createLinearGradient(0, 0, 0, 392); g.addColorStop(0, '#2F7FD0'); g.addColorStop(1, '#C9ECF8'); x.fillStyle = g; x.fillRect(0, 0, 960, 540); for (const [c, d] of ANIME) { x.fillStyle = c; x.fill(new Path2D(d)); } }, 64), M.mul(F, M.t(0, TV.y, TV.z + .25)), TV.w, TV.h, .9);
}

const JF = (() => { const z = V.norm([-.85, 0, .53]), x = V.cross([0, 1, 0], z); return [...x, 0, 0, 1, 0, 0, ...z, 0, 139, 0, -187.8, 1]; })();
function setJapan(E) {
  const m = new Mesh(), r = random(81), F = JF; m.at(-12, -.3, -24, m => fuji(m, 19, 14.2));
  m.box(9, 0, -3, 23, .16, 13, '#B8BBB8', '#CDD0CC'); [[1.5, 6, 3.4], [5.6, 9, 3.6], [10, 7.4, 4], [14.4, 11, 3.8], [18.4, 7.6, 3.4]].forEach(([x, h, w], i) => tower(m, x, -6.5, w, h, 3.4, ['#E9E2D4', '#C9D3DA', '#E6D3CB', '#D3D8DF', '#DDD3C0'][i], r, .6)); [[4, 11.5], [12.4, 13], [20, 10]].forEach(([x, h]) => tower(m, x, -10.5, 3.8, h, 3, '#BFC8D1', r, .5));
  // 紅白鐵塔
  m.at(-1.8, 0, -8.5, m => { const c = [C.red, '#FFFFFF']; for (let i = 0; i < 9; i++) { const a = i / 9, b = (i + 1) / 9, w = t => 1.9 * Math.pow(1 - t, 1.9) + .16, y = t => t * 12.6; for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.tube([[p * w(a), y(a), q * w(a)], [p * w(b), y(b), q * w(b)]], .13, c[i >> 0 & 1], 4); for (const [p, q] of [[[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]], [[-1, 1], [1, 1]]]) { m.tube([[p[0] * w(a), y(a), p[1] * w(a)], [q[0] * w(b), y(b), q[1] * w(b)]], .06, c[i & 1], 3); } } m.box(0, 5.4, 0, 1.9, .7, 1.9, '#FFFFFF'); m.box(0, 9.2, 0, .9, .5, .9, '#FFFFFF'); m.cyl(0, 12.4, 0, .1, .03, 2.4, C.red, 6); });
  // 居酒屋一條街
  for (let i = 0; i < 3; i++) m.at(1.2 + i * 3, .14, -1.7, m => { m.box(0, 0, 0, 2.7, 2.1, 2.2, C.wood); m.box(0, .1, 1.12, 2, 1.5, .05, ['#FFE2A6', 1]); for (let k = 0; k < 4; k++) m.box(-.75 + k * .5, 1.02, 1.35, .45, .6, .04, i & 1 ? '#2F5FA0' : '#C93A27'); slope(m, [-1.6, 2, 1.7], [1.6, 2, 1.7], [1.5, 2.85, 0], [-1.5, 2.85, 0], C.tile, 8, .12); slope(m, [1.6, 2, -1.5], [-1.6, 2, -1.5], [-1.5, 2.85, 0], [1.5, 2.85, 0], C.tile, 8, .12); }); for (let i = 0; i < 6; i++) lantern(m, F, .1 + i * 1.5, 1.75, .15, .75);
  // 購物街：大紙袋
  for (const [x, z, c, k] of [[12.2, .4, C.red, 1.15], [14.6, 1.1, '#F2B632', .85], [16.7, .2, '#2F6FB0', 1.05]]) m.at(x, .14, z, m => { m.box(0, 0, 0, 1.6, 2, .9, c, shade(c, -.25)); m.box(0, .7, .46, .7, .7, .03, '#FFFFFF'); for (const q of [-.44, .44]) { const p = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; p.push([Math.cos(a) * .42, 2 + Math.sin(a) * .62, q]); } m.tube(p, .05, '#F8F0DE', 5); } }, -.12 + z * .1, k);
  shopSign(E, F, M.t(14.4, 6.6, -4.72), 'SALE', 3.1, 1.2, C.red, '#FFFFFF', { size: .9 }); shopSign(E, F, M.t(5.6, 7, -4.62), '東京', 2.6, 1.3, '#FFFFFF', C.ink, { size: .95 });
  // 五重塔、櫻花、海上鳥居
  m.at(-9.5, .1, -3.6, m => { m.box(0, 0, 0, 3.6, .4, 3.6, C.stone); for (let i = 0; i < 5; i++) { const k = 1 - i * .11, y = .4 + i * 1.5; m.box(0, y, 0, 2.1 * k, 1, 2.1 * k, i & 1 ? C.red : '#D9442F', C.red); m.box(0, y + .25, 0, 2.14 * k, .45, 2.14 * k, C.plaster); const o = 1.85 * k, q = .75 * k, a = y + .92, b = y + 1.5; for (let s = 0; s < 4; s++) m.in(M.ry(s * Math.PI / 2), m => slope(m, [-o, a, o], [o, a, o], [q, b, q], [-q, b, q], C.tile, 7, .1, .1)); } m.cyl(0, 7.85, 0, .07, .04, 1.9, '#E0B84A', 6); for (let i = 0; i < 4; i++) m.torus(0, 8.2 + i * .28, 0, .2, .04, '#E0B84A', 10, 4); });
  [[-13, -1.4, 1.15], [-6.2, -.8, 1.05], [-11.6, 1.8, .85], [-4.4, -4.2, 1.1], [-15.4, -5, 1.2], [-6.8, -7, 1.1], [20.6, -1.8, 1]].forEach(([x, z, k], i) => sakura(m, x, z, k, i + 3)); m.at(-9.6, -1.5, 9.4, m => torii(m, 1.45)); crowd(m, r, 24, .2, 18, .9, 2.8, .95, .14); crowd(m, r, 6, -12, -5, -.2, 1.5, .95, .02); E.add(m, { M: F });
}
function setEast(E) { const F = RAIL.frame(ST.east), m = new Mesh(), r = random(91); for (const [x, z, k] of [[-9, -3.4, 1.35], [-6.8, -4, 1.1], [10.8, -3.2, 1.4], [13.2, -4.1, 1.15], [4.6, -4.3, .9]]) tree(m, x, 0, z, k, 'palm', r); for (let i = 0; i < 9; i++) m.ball(-14 + i * 3.6 + r(), -.7, -8.6 - r() * 2.4, .5 + r() * .8, .5 + r() * .5, .5 + r() * .6, ['#7F8D8C', '#6E7C7D'][i & 1], 6, 4); E.add(m, { M: F }); const B = new Mesh(); B.skin([-1.9, -1.2, .6, 1.7, 2.3].map((x, i) => { const w = [.55, .75, .8, .5, .05][i], h = [.75, .7, .7, .85, 1.05][i]; return [[x, h, w], [x, -.25, w * .55], [x, -.25, -w * .55], [x, h, -w]]; }), j => j === 3 ? C.woodL : j === -1 ? '#FFFFFF' : '#FFFFFF'); B.box(-.6, .7, 0, 1.2, .95, .95, '#3F86C9'); B.box(-.55, 1.1, .48, .8, .35, .03, C.glass); B.box(-.6, 1.65, 0, 1.4, .1, 1.1, '#FFFFFF'); B.box(.9, .7, 0, .07, 1.7, .07, C.dark); const o = E.add(B); TICK.push(t => { o.M = M.all(F, M.t(5 + Math.sin(t * .05) * 3, -.72 + Math.sin(t * 1.1) * .08, -17), M.ry(.35), M.rz(Math.sin(t * .9) * .04), M.s(1.25)); }); }
