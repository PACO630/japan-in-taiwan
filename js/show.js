// 導演：第 p 頁的時候鏡頭在哪、天色怎樣、火車開到哪；按鍵只改「要去第幾頁」，其他全部跟著 p 走
(async () => {
  const $ = s => document.querySelector(s), root = document.documentElement, slides = [...document.querySelectorAll('.slide')], N = slides.length, still = matchMedia('(prefers-reduced-motion: reduce)');
  const layer = $('#tags'), num = $('#num'), cv = $('#view');
  let at = clamp(parseInt(location.hash.slice(1)) - 1 || 0, 0, N - 1), step = 0, off3d = false;
  const steps = i => +slides[i].dataset.steps || 0;

  // MARK: 翻頁
  function show(i, s) {
    i = clamp(i, 0, N - 1); at = i; step = clamp(s, 0, steps(i)); num.textContent = `${i + 1} / ${N}`; try { history.replaceState(null, '', i ? '#' + (i + 1) : location.pathname + location.search); } catch {}
    slides.forEach((e, k) => { e.classList.toggle('step1', k === i ? step > 0 : k < i); e.setAttribute('aria-hidden', k !== i); }); if (off3d) flat();
  }
  const next = () => step < steps(at) ? show(at, step + 1) : at < N - 1 && show(at + 1, 0), prev = () => step > 0 ? show(at, step - 1) : at > 0 && show(at - 1, steps(at - 1));
  const full = () => { document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {}); awake(); };
  let lock = null; async function awake() { try { if (!lock || lock.released) lock = await navigator.wakeLock.request('screen'); } catch {} } document.addEventListener('visibilitychange', () => { if (!document.hidden && lock) awake(); });
  // 簡報筆：上下頁送的是 PageDown／PageUp（有的送方向鍵），播放鍵送 F5，黑畫面鍵送「.」或「b」
  const NEXT = ['PageDown', 'ArrowRight', 'ArrowDown', ' ', 'Enter', 'n', 'N', 'MediaTrackNext'], PREV = ['PageUp', 'ArrowLeft', 'ArrowUp', 'Backspace', 'p', 'P', 'MediaTrackPrevious'];
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key, btn = e.target.closest?.('button'); if (btn && (k === ' ' || k === 'Enter')) return;
    const dark = root.classList.contains('dark'), isN = NEXT.includes(k), isP = PREV.includes(k);
    if (isN || isP) { e.preventDefault(); if (e.repeat) return; if (dark) return root.classList.remove('dark'); awake(); isN ? next() : prev(); }
    else if (k === 'Home') { e.preventDefault(); show(0, 0); } else if (k === 'End') { e.preventDefault(); show(N - 1, 0); }
    else if (k === 'F5' || k === 'f' || k === 'F') { e.preventDefault(); if (!e.repeat && !(k === 'F5' && document.fullscreenElement)) full(); }
    else if (k === '.' || k === 'b' || k === 'B') { e.preventDefault(); if (!e.repeat) root.classList.toggle('dark'); }
  });
  let idle; const wake = () => { document.body.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => document.body.classList.add('idle'), 2200); }; addEventListener('pointermove', e => { if (e.movementX || e.movementY || e.pointerType === 'touch') wake(); }); wake();
  $('.ctl').addEventListener('click', e => { const g = e.target.closest('button')?.dataset.go; if (g) { ({ next, prev, full })[g](); wake(); e.target.closest('button').blur(); } });
  let down = null; addEventListener('pointerdown', e => { if (!e.target.closest('.ctl')) down = [e.clientX, e.clientY]; }); addEventListener('pointerup', e => { if (!down || e.button) return; const dx = e.clientX - down[0], dy = e.clientY - down[1]; down = null; if (root.classList.contains('dark')) return root.classList.remove('dark'); if (Math.hypot(dx, dy) > 40) return (Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? next() : prev(); e.clientX < innerWidth * .22 ? prev() : next(); }); addEventListener('contextmenu', e => e.preventDefault());
  let roll = 0, rest = 0; addEventListener('wheel', e => { e.preventDefault(); const n = performance.now(); if (n - rest < 90 || n - roll < 550) { rest = n; return; } if (Math.abs(e.deltaY) + Math.abs(e.deltaX) < 6) return; rest = roll = n; (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) > 0 ? next() : prev(); }, { passive: false });
  addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1)); if (n) show(n - 1, 0); });

  document.querySelectorAll('.tags li').forEach(li => { const i = [...li.parentNode.children].indexOf(li), s = document.createElement('span'), b = document.createElement('b'); b.textContent = li.textContent; li.textContent = ''; s.className = 'tag'; s.style.setProperty('--i', i); s.append(b); li.append(s); });
  function flat() { off3d = true; root.classList.add('flat'); root.style.setProperty('--bg', ['#BFE3EF', '#BFE3EF', '#BFE3EF', '#BDE4F2', '#F4B27C', '#1D1B45', '#BFE3EF', '#BFE3EF'][at]); slides.forEach((e, k) => { const on = k === at; e.style.visibility = on ? 'visible' : 'hidden'; e.style.opacity = on ? 1 : 0; e.classList.toggle('on', on); e.classList.toggle('live', on); }); }

  show(at, 0); await Promise.race([document.fonts.load('700 20px Sign', 'Food日本'), new Promise(r => setTimeout(r, 3000))]).catch(() => {});
  let W3; const ask = location.search; try { if (/[?&]flat\b/.test(ask)) throw new Error('flat'); W3 = new World(cv); } catch (e) { console.warn('3D off:', e.message); flat(); return; }

  // MARK: 每一頁的鏡頭。座標跟著那一站的鐵軌：x 往前、y 往上、z 朝向觀眾
  const F = k => k === 'japan' ? JF : k === 'map' ? M.id() : RAIL.frame(ST[k]), T = RAIL.len;
  const SKY = {
    morning: { top: '#6DB9E4', hor: '#D8EFF3', amb: '#93A6B4', gnd: '#7E8780', sun: '#7E6E55', l: [-.5, .72, .55], at: [-.6, .5, -.6], sunny: 0, disc: '#FFF2CE', night: 0, star: 0, deep: '#4F9CC6', shal: '#8FD3D6', foam: '#FFFFFF' },
    noon: { top: '#4DA8E2', hor: '#CDEAF4', amb: '#95A9B9', gnd: '#838B82', sun: '#7F7058', l: [-.42, .8, .5], at: [0, 1, 0], sunny: 0, disc: '#FFF6DC', night: 0, star: 0, deep: '#3F93C6', shal: '#86D2D8', foam: '#FFFFFF' },
    late: { top: '#5FA9D6', hor: '#FBE3BC', amb: '#A09C9C', gnd: '#8B8074', sun: '#86683F', l: [-.55, .62, .55], at: [.5, .24, -1], sunny: .5, disc: '#FFE1A0', night: .12, star: 0, deep: '#4C93B8', shal: '#9BCFC9', foam: '#FFF6E4' },
    sunset: { top: '#5C7CB8', hor: '#FFBE7D', amb: '#B09AA2', gnd: '#94786E', sun: '#9A6A42', l: [-.7, .5, .52], at: [.42, .075, -1], sunny: 1, disc: '#FFC26B', night: .62, star: 0, deep: '#5B7FA6', shal: '#C9A79A', foam: '#FFE9CF' },
    night: { top: '#0D1238', hor: '#40347C', amb: '#76749E', gnd: '#8A6C88', sun: '#363C62', l: [-.4, .75, .55], at: [-.5, .5, -1], sunny: 0, disc: '#C9D4FF', night: 1, star: 1, deep: '#1B2452', shal: '#2E3D78', foam: '#A9B6EE' },
    dawn: { top: '#6E93D2', hor: '#FFD0C2', amb: '#A496A6', gnd: '#837A84', sun: '#7E5E50', l: [-.55, .6, .6], at: [.75, .1, -1], sunny: .7, disc: '#FFD9B0', night: .35, star: 0, deep: '#5D8DBF', shal: '#A9CCD8', foam: '#FFF1EA' },
    day: { top: '#5FB4E4', hor: '#DDF1F5', amb: '#97AAB6', gnd: '#848C84', sun: '#7C6D56', l: [-.55, .7, .45], at: [0, 1, 0], sunny: 0, disc: '#FFF6DC', night: 0, star: 0, deep: '#4296C6', shal: '#84D0D6', foam: '#FFFFFF' },
    rise: { top: '#74B4E0', hor: '#FFDDA6', amb: '#A29A96', gnd: '#8A7C70', sun: '#8A6A44', l: [-.6, .55, .6], at: [.86, .1, -1], sunny: 1, disc: '#FFD37A', night: .15, star: 0, deep: '#4C93BC', shal: '#A9D3CB', foam: '#FFF3DC' },
  };
  /** [第幾頁, 站, 鏡頭位置, 看哪裡, 視角, 天色, 車頭位置] */
  const CUT = [
    [-1, 'start', [30, 15, 34], [0, 2, -2], 32, 'morning', ST.start - 26],
    [0, 'start', [2, 5.4, 22.5], [-.6, 4.9, -2], 32, 'morning', ST.start + 5.2],
    [1, 'start', [1, 4.1, 16.2], [.6, 4.35, 0], 32, 'morning', ST.start + 24.4],
    [2, 'start', [2, 15.5, 17], [19, 7.6, -7], 40, 'morning', ST.start + 40],
    [3, 'food', [0, 8.2, 20], [0, 5, -4.5], 34, 'noon', ST.food + 49],
    [3.36, 'where', [-2, 10, 28], [4, 5.4, -5], 38, 'noon', ST.where + 40],
    [3.68, 'ramen', [0, 10.5, 27], [5, 5.4, -5], 38, 'late', ST.ramen + 42],
    [4, 'house', [-1, 5.6, 20.5], [0, 5, -5], 34, 'sunset', ST.house + 44],
    [4.34, 'three', [2, 10, 28], [6, 5.4, -5], 38, 'sunset', ST.three + 48],
    [4.6, 'three', [30, 26, 22], [62, 12, -6], 42, 'sunset', ST.three + 78],
    [4.8, 'pop', [-26, 16, 24], [0, 8, -6], 38, 'night', ST.pop - 16],
    [5, 'pop', [-1.4, 6.6, 20.5], [-1.4, 6.8, -5], 36, 'night', ST.pop + 13.4],
    [5.2, 'map', [26, 30, -66], [25, 6, -106], 40, 'night', ST.pop + 34],
    [5.46, 'map', [42, 92, 0], [16, 2, -84], 40, 'dawn', ST.pop + 80],
    [6, 'map', [60, 254, 204], [-43, 0, 10], 35, 'day', ST.pop + 146],
    [6.46, 'start', [26, 74, 66], [2, 2, -4], 38, 'day', T + ST.start - 60],
    [6.78, 'start', [11, 17, 33], [1, 4.4, -3], 36, 'morning', T + ST.start - 14],
    [7, 'start', [5.6, 4.4, 19.5], [.2, 5.2, -3], 34, 'morning', T + ST.start + 5.2],
  ];
  const P = CUT.map(c => c[0]), track = f => { const v = CUT.map(f); if (typeof v[0] === 'number') return pchip(P, v); const n = v[0].map((_, i) => pchip(P, v.map(a => a[i]))); return p => n.map(g => g(p)); };
  const KEY = CUT.map(([p, st, e, a, fov, sky, s]) => { const f = F(st), k = SKY[sky]; const o = { eye: M.pt(f, e), look: M.pt(f, a), fov: fov * Math.PI / 180, s, sky }; for (const c of ['top', 'hor', 'amb', 'gnd', 'sun', 'disc', 'deep', 'shal', 'foam']) o[c] = rgb(k[c]).map(v => v / 255); o.L = V.norm(M.dir(st === 'map' ? RAIL.frame(ST.start) : f, k.l)); o.at = V.norm(M.dir(f, k.at)); o.sunny = k.sunny; o.night = k.night; o.star = k.star; return o; });
  const get = {}; for (const k of ['eye', 'look', 'fov', 's', 'top', 'hor', 'amb', 'gnd', 'sun', 'disc', 'deep', 'shal', 'foam', 'L', 'at', 'sunny', 'night', 'star']) { const v = KEY.map(o => o[k]); get[k] = track((_, i) => v[i]); }
  const pt = (st, p) => M.pt(F(st), p), SPOT = { rice: pt('food', [3.3, 5.1, -6.3]), roof: pt('house', [5.7, 10.2, -7.1]), floors: pt('house', [11.2, 6.7, -7.1]), anime: pt('pop', [3.4, 6.55, -6.5]), show: pt('pop', [9.5, 8.55, -6.5]) };
  W3.pins.forEach((p, i) => SPOT['pin' + (i + 1)] = V.add(p.p, [0, 20, 0])); const cargo = { ichiban: 2, oden: 3, taxi: 4 }, TOP = { ichiban: 5.15, oden: 4.75, taxi: 4.05 };
  const lists = slides.map(s => { const u = s.querySelector('.tags'); if (!u) return null; layer.append(u); return { u, li: [...u.children].map(e => ({ e, key: e.dataset.at })) }; });

  // MARK: 畫面大小
  let W = 0, H = 0, dpr = 1, cap = 2, cam = { g: 1, z: 1 };
  function size() {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, cap, Math.sqrt(4.2e6 / (W * H))); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    // 畫面比 16:9 窄（4:3 投影機、直的手機）就把視角放寬，左右才不會被切掉；放到極限才往後退，免得退進樹林裡
    const need = Math.max(1, 16 / 9 / (W / H) * (W / H <= 1 ? .84 : 1)), z = Math.min(need, 2.3); cam = { z, g: need / z };
  }
  addEventListener('resize', size); size();
  const lens = p => { const at = get.look(p), e = get.eye(p), eye = V.add(at, V.mul(V.sub(e, at), cam.g)); eye[1] = Math.max(eye[1], 1.6); return { at, eye, tan: Math.tan(get.fov(p) / 2) * cam.z, dist: V.len(V.sub(eye, at)) }; };
  /** 每一頁的牌子是立在場景裡的一片透明板：到站時剛好對齊螢幕，離開時照透視飛走 */
  const PLANE = slides.map((_, i) => i === 6 ? .5 : .62);
  function glue(i, VP) {
    const c = lens(i), D = c.dist * PLANE[i], a = W / H, iv = invRigid(M.look(c.eye, c.at)), A = [2 / W * c.tan * a * D, 0, 0, 0, 0, -2 / H * c.tan * D, 0, 0, 0, 0, 1, 0, -c.tan * a * D, c.tan * D, -D, 1], m = M.mul(VP, M.mul(iv, A)), w = (x, y) => m[3] * x + m[7] * y + m[15];
    if (Math.min(w(0, 0), w(W, 0), w(0, H), w(W, H)) < D * .08) return null; const o = [0, 4, 12].map(k => [W / 2 * (m[k] + m[k + 3]), H / 2 * (m[k + 3] - m[k + 1]), m[k + 3]]), n = o[2][2]; return `matrix3d(${[o[0][0], o[0][1], 0, o[0][2], o[1][0], o[1][1], 0, o[1][2], 0, 0, n, 0, o[2][0], o[2][1], 0, o[2][2]].map(v => +(v / n).toFixed(9)).join()})`;
  }
  const invRigid = m => M.rigid(m);

  // MARK: 一格一格
  let p = at > 0 || still.matches ? at : -1, a1 = p, a2 = p, last = 0, t = 0, prevLook = {}; const SLOW = { 3: .76, 4: .64, 5: .7, 6: .72, '-1': .5 };
  /** 三層平滑：起步柔、停得軟，半路再按也不會頓 */
  function move(dt) { const d = Math.abs(at - p); if (still.matches) { p = a1 = a2 = at; return; } if (d < 1e-5) { p = a1 = a2 = at; return; } const k = 6.4 * (SLOW[Math.floor(Math.min(p, at) + 1e-3)] || 1) * (d > 1.6 ? .8 : 1), n = Math.max(1, Math.round(dt * 240)), h = 1 - Math.exp(-k * dt / n); for (let i = 0; i < n; i++) { a1 += (at - a1) * h; a2 += (a1 - a2) * h; p += (a2 - p) * h; } }
  function scene(p, t, dom) {
    const c = lens(p), high = ramp(p, 5.24, 5.66) * (1 - ramp(p, 6.3, 6.72)), sky = { fog: null }; for (const k of ['top', 'hor', 'amb', 'gnd', 'sun', 'disc', 'deep', 'shal', 'foam', 'sunny', 'night', 'star']) sky[k] = get[k](p); sky.L = V.norm(get.L(p)); sky.at = V.norm(get.at(p)); sky.fog = V.mix(sky.hor, sky.top, .12);
    W3.update(t, { s: get.s(p), pin: ramp(p, 5.7, 6.02) * (1 - ramp(p, 6.14, 6.4)), eye: c.eye }); W3.glows(sky.night, c.eye);
    const a = W / H, far = lerp(620, 1500, high), near = lerp(.6, 8, high), proj = M.persp(2 * Math.atan(c.tan), a, near, far), view = M.look(c.eye, c.at), f = V.norm(V.sub(c.at, c.eye)), reach = lerp(30, 150, high) * (W / H < 1 ? 1.3 : 1), focus = high > .01 ? V.mix(V.add(c.eye, V.mul(f, Math.min(c.dist, 26))), [5, 0, 0], high) : V.add(c.eye, V.mul(f, Math.min(c.dist, 26) + 1));
    const VP = W3.E.frame({ eye: c.eye, view, proj, sky, t, focus: high > .5 ? focus : focus, reach, shade: EASY[easy][1] ? 1 - Math.sin(high * Math.PI) * .9 : 0, hold: EASY[easy][1] === 2 && ++beat & 1, fogDen: lerp(1 / 210, 1 / 900, high) }); if (dom) boards(p, VP);
  }
  const lastCls = slides.map(() => '');
  function boards(p, VP) {
    slides.forEach((e, i) => {
      const d = Math.abs(p - i), o = 1 - ramp(d, .1, .52), tr = o > .002 ? d < 1e-5 ? 'none' : glue(i, VP) : null, cls = (tr ? 'L' : '') + (tr && (i === at && d < .42 || lastCls[i].includes('O')) ? 'O' : ''); if (cls !== lastCls[i]) { lastCls[i] = cls; e.style.visibility = tr ? 'visible' : 'hidden'; e.classList.toggle('live', !!tr); e.classList.toggle('on', cls.includes('O')); if (lists[i]) { lists[i].u.style.visibility = tr ? 'visible' : 'hidden'; lists[i].u.classList.toggle('on', cls.includes('O')); } }
      if (!tr) return; e.style.transform = tr; e.style.opacity = o.toFixed(3);
      if (lists[i]) { lists[i].u.style.opacity = o.toFixed(3); for (const { e: li, key } of lists[i].li) { const q = SPOT[key] || M.pt(W3.cars[cargo[key]].o.M, [0, TOP[key], 0]), w = VP[3] * q[0] + VP[7] * q[1] + VP[11] * q[2] + VP[15]; if (w < .5) { li.style.transform = 'translate(-999px,-999px)'; continue; } const x = (VP[0] * q[0] + VP[4] * q[1] + VP[8] * q[2] + VP[12]) / w, y = (VP[1] * q[0] + VP[5] * q[1] + VP[9] * q[2] + VP[13]) / w; let sx = (x + 1) / 2 * W, sy = (1 - y) / 2 * H; if (W < H) { const w = li.firstChild.offsetWidth / 2 + 6; sx = clamp(sx, w, W - w); } if (d < .02) { sx = Math.round(sx); sy = Math.round(sy); } li.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0)`; } }
    });
  }
  /** 電腦跟不上就一級一級減負擔，動作一定要順；減了也沒有變快（例如投影機本來就只有 30 格）就還原 */
  const EASY = [[2, 1], [1.5, 1], [1.25, 1], [1, 1], [1, 2], [.75, 2], [.75, 0]]; let easy = 0, pace = 1 / 60, seen = 0, slow = 0, trial = null, fixed = false, beat = 0;
  function tune(dt) {
    if (fixed || dt > .2 || document.hidden || ++seen < 50) return; pace = lerp(pace, dt, .06); slow = lerp(slow, dt > .0225 ? 1 : 0, .04); const set = i => { easy = i; cap = EASY[i][0]; size(); seen = 20; slow = 0; };
    if (trial) { if (++trial.n < 45) return; if (pace > trial.pace * .9 && easy === EASY.length - 1) { set(trial.from); fixed = true; } else if (slow < .3) trial = null; else if (easy < EASY.length - 1) { trial.n = 0; set(easy + 1); } return; }
    if (slow > .35 && easy < EASY.length - 1) { let i = easy + 1; while (i < 3 && EASY[i][0] >= dpr) i++; trial = { pace, from: easy, n: 0 }; set(i); }
  }
  let auto = true; function frame(now) { requestAnimationFrame(frame); const raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now; if (!auto) return; t += dt; move(dt); tune(raw); scene(p, t, true); }
  for (let i = 0; i < N; i++) scene(i, 0, false);        // 先把每一站都畫過一次，第一次開到那裡才不會頓
  W3.E.gl.finish(); show(at, step); root.classList.add('ready'); last = performance.now(); requestAnimationFrame(frame);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
  window.show = { get p() { return p; }, get at() { return at; }, get step() { return step; }, get dpr() { return dpr; }, get easy() { return easy; }, show, next, prev, world: W3, /** 測試用：直接停在第 q 頁 */ pose(q, time = 3) { auto = false; t = time; scene(q, t, true); }, play() { auto = true; }, jump(i, s = 0) { show(i, s); p = a1 = a2 = at; } };
})();
