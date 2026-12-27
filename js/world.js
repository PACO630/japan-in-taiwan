// 把島、布景、火車、雲組起來，算出每一格的樣子
class World {
  constructor(canvas) {
    const E = this.E = new Engine(canvas); buildLand(E); setStart(E); setFood(E); setWhere(E); setRamen(E); setHouse(E); setThree(E); setPop(E); setScreen(E); setJapan(E); setEast(E); this.train(); this.air();
  }
  /** 車頭、車廂、四節載貨的平車：一級棒、關東煮、計程車、富士山 */
  train() {
    const E = this.E, mk = f => { const m = new Mesh(); f(m); return E.add(m); }, goods = f => m => { wagon(m); m.at(0, 1, 0, f); };
    this.cars = [[0, m => railcar(m, true)], [6.55, m => railcar(m, false)], [29.1, goods(ichiban)], [23.6, goods(oden)], [18.1, goods(taxi)], [12.6, goods(m => { m.box(0, 0, 0, 4.3, .2, 1.8, '#6CB868'); m.at(-.25, .15, 0, m => m.in(M.s(1, 1, .62), m => fuji(m, 1.62, 2.35, 22, 5))); m.at(1.62, .2, .32, m => torii(m, .27)); m.at(1.7, .2, -.45, m => sakura(m, 0, 0, .34)); m.at(-1.8, .2, .4, m => sakura(m, 0, 0, .3)); })]].map(([gap, f]) => ({ gap, o: mk(f) }));
    const sign = (car, text, w, h, bg, fg, p) => ({ car, p: M.t(...p), o: E.sign(board(w, h, x => { x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, w, h, h * .16); x.fill(); x.fillStyle = fg; type(x, text, h * .74); x.fillText(text, w / 2, h * .53); }, 160), M.id(), w, h, .9) });
    this.words = [sign(2, 'いちばん', 2.5, .66, '#FFF6E6', '#2F6FB0', [0, 1.16, .97]), sign(3, 'おでん', 2.5, .78, '#FFF6E6', C.red, [0, 1.17, .85]), sign(4, 'TAXI', .84, .3, '#FFF6D8', C.ink, [-.2, 3.43, .16])]; TICK.push((t, e) => steam(e, this.cars[3].o.M, [0, 2.3, 0], 1.1, t, 6, .24, .62));
  }
  /** 某節車在鐵軌上的位置和方向：前後兩個轉向架都踩在軌道上 */
  onRail(s) { const a = RAIL.at(s + 1.9), b = RAIL.at(s - 1.9), l = Math.hypot(a[0] - b[0], a[1] - b[1]), dx = (a[0] - b[0]) / l, dz = (a[1] - b[1]) / l; return [dx, 0, dz, 0, 0, 1, 0, 0, -dz, 0, dx, 0, (a[0] + b[0]) / 2, -.02, (a[1] + b[1]) / 2, 1]; }
  air() {
    const E = this.E, r = random(5); this.clouds = [];
    for (let k = 0; k < 4; k++) { const m = new Mesh(), n = 5 + k % 3; for (let i = 0; i < n; i++) { const t = i / (n - 1) - .5, s = 1.5 - Math.abs(t) * 1.6 + r() * .4; m.ball(t * 6.4, s * .25, (r() - .5) * 1.2, s * 1.25, s * .8, s, '#FFFFFF', 9, 6); } this.clouds.push(m); }
    this.cloud = Array.from({ length: 26 }, (_, i) => { const a = r() * TAU, q = 70 + r() * 90, x = i < 18 ? Math.cos(a) * q * .8 : 100 + r() * 110, z = i < 18 ? Math.sin(a) * q * 1.25 - 5 : -250 + r() * 100; return { x, z, y: 21 + r() * 12, k: 1.3 + r() * 1.6, v: .25 + r() * .3, o: E.add(this.clouds[i % 4], { cast: false }) }; });
    // 收尾從天上看的時候，三個重點插三根大圖釘
    this.pins = [['#E0472E', ST.food], ['#1F7A5C', ST.house], ['#D6417F', ST.pop]].map(([c, s]) => { const m = new Mesh(); m.cyl(0, 0, 0, .35, .8, 13, '#FFFFFF', 10); m.ball(0, 16, 0, 4.4, 4.4, 4.4, c, 22, 14); m.ball(-1.5, 17.8, 2.6, 1, .8, .7, shade(c, .55), 10, 6); const p = M.pt(RAIL.frame(s), [0, 0, -5]); return { p, o: E.add(m, { M: M.t(...p) }) }; });
  }
  /** s：車頭在哪；pin：圖釘長出多少 */
  update(t, { s, pin, eye }) {
    this.cars.forEach(c => { c.o.M = this.onRail(s - c.gap); }); for (const w of this.words) w.o.M = M.mul(this.cars[w.car].o.M, w.p);
    for (const c of this.cloud) { const x = c.x + Math.sin(t * c.v * .05 + c.z) * 9, d = Math.hypot(x - eye[0], c.y - eye[1], c.z - eye[2]); c.o.on = d > 14 * c.k; c.o.M = [c.k, 0, 0, 0, 0, c.k, 0, 0, 0, 0, c.k, 0, x, c.y, c.z, 1]; }
    this.pins.forEach((p, i) => { const k = clamp(pin * 1.5 - i * .25), e = k <= 0 ? 0 : 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); p.o.on = k > .01; p.o.M = M.all(M.t(...p.p), M.s(e)); });
    for (const f of TICK) f(t, this.E);
  }
  glows(night, eye) { if (night > .02) for (const [p, r, c, a] of LIGHTS) if (Math.hypot(p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]) < 80) this.E.dot(p, r, c, a * night, 0, 1); }
}
