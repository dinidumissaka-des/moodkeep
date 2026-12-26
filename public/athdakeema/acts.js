/* What your hands do in all three stories: carry something, rub, hold. Every one is a step the voice has just told. */
const DO = {
  sound: { knead: 'leaf', carry: 'swish' },
  /* a string of dough from a hole: it hangs a little crooked */
  string(g, x, y, len, k, to = x) { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + Math.sin(k * 5) * 3, y + len * .35, to + Math.cos(k * 7) * 4, y + len * .7, to, y + len); g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = '#a57c6c'; g.stroke(); g.lineWidth = 3.2; g.strokeStyle = '#fffaf0'; g.stroke(); },
  heap(g, x, y, k, look) {                          // something laid on a plate or in a vessel, k = how much
    const R = (n => () => (n = n * 16807 % 2147483647) / 2147483647)(Math.round(x * 7 + y));
    if (look === 'curry') {
      g.fillStyle = '#e9b13c'; g.strokeStyle = '#8a4a2a'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.2832, r = 1 + .1 * Math.sin(a * 3 + x) + .06 * Math.sin(a * 5); g.lineTo(x + Math.cos(a) * 32 * k * r, y + Math.sin(a) * 12 * k * r); } g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#f6cf6a'; oval(g, x - 8 * k, y - 3 * k, 13 * k, 3.6 * k); g.fill(); g.fillStyle = '#3f7a48'; for (let i = 0; i < 2; i++) { g.beginPath(); g.ellipse(x + (i ? 12 : -10) * k, y + (i ? -2 : 4) * k, 4.6, 2, i ? .5 : -.4, 0, 7); g.fill(); } return;
    }
    const wide = 66 * k ** .5, deep = 19 * k ** .5, tall = 30 * k, n = Math.round(620 * k), hill = r => (Math.cos(Math.min(1, r) * 3.14) + 1) / 2 * tall;      // a small hill of grains, the far ones first
    const all = Array.from({ length: n }, () => { const a = R() * 6.283, r = Math.sqrt(R()) * (1 + .06 * Math.sin(a * 5)); return [x + Math.cos(a) * r * wide, y + Math.sin(a) * r * deep, hill(r), R() * 3]; }).sort((a, b) => a[1] - b[1]);
    g.strokeStyle = 'rgba(150,104,88,.75)'; g.lineWidth = .7; for (const [a, b, up, c] of all) { g.fillStyle = c > 1.5 ? '#fffcf5' : '#f8eee0'; g.beginPath(); g.ellipse(a, b - up, 4.1, 2, c, 0, 7); g.fill(); g.stroke(); }
  },
  handful(g, x, y, look) {
    if (look === 'curry') { g.strokeStyle = '#6b3a2a'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(x + 14, y - 4); g.lineTo(x + 66, y - 44); g.stroke(); g.strokeStyle = '#a5633c'; g.lineWidth = 6; g.stroke(); oval(g, x, y, 24, 12); g.fillStyle = '#7a4630'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = '#4a2430'; g.stroke(); oval(g, x, y - 3, 19, 8); g.fillStyle = '#e9b13c'; g.fill(); }
    else DO.heap(g, x, y + 8, .28, look);
  },
  sack(g, x, y, s, rice) {                          // paddy goes out in it, rice comes back
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 2.4; g.strokeStyle = '#4a2430';
    g.beginPath(); g.moveTo(-26, -20); g.bezierCurveTo(-42, 4, -38, 30, -24, 34); g.lineTo(24, 34); g.bezierCurveTo(38, 30, 42, 4, 26, -20); g.closePath(); g.fillStyle = '#d9a765'; g.fill(); g.stroke();
    g.strokeStyle = 'rgba(122,70,42,.55)'; g.lineWidth = 1.4; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(-30, 8 + i * 13); g.quadraticCurveTo(0, 14 + i * 13, 30, 8 + i * 13); g.moveTo(i * 13, -14); g.quadraticCurveTo(i * 17, 10, i * 13, 32); g.stroke(); }
    g.lineWidth = 2; g.strokeStyle = '#4a2430'; oval(g, 0, -20, 27, 10); g.fillStyle = rice ? '#fffaf1' : '#e8b04a'; g.fill(); g.stroke();
    g.lineWidth = 1; for (let i = 0; i < 16; i++) { oval(g, Math.cos(i * 2.4) * 20 * Math.sqrt(i / 16), -23 + Math.sin(i * 2.4) * 6 * Math.sqrt(i / 16), 4.4, 2.1); g.fill(); g.stroke(); }
    g.restore();
  },
  /* pull something with the pointer; the space and enter keys do it by themselves */
  drag(b, start, move, stop, key) {
    b.style.touchAction = 'none'; b.oncontextmenu = e => e.preventDefault(); let held = false;
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); held = true; b.classList.add('seen'); start(...toDraw(e)); };
    b.onpointermove = e => { if (held) move(...toDraw(e)); };
    b.onpointerup = b.onpointercancel = () => { if (!held) return; held = false; b.classList.remove('seen'); stop(); };
    b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); key(); } };
  },
};

Object.assign(ACTS, {
  /* from one vessel to another, or to every plate. c.carry: from, r (reach), to, times, look, name */
  carry(c, done) {
    const m = c.carry, [x, y, w, h] = m.area, [cv, g] = sheet(x, y, w, h), full = m.to.map(() => 0), need = m.times || 1; let hand = null, over = false;
    const draw = () => {
      g.clearRect(x, y, w, h); m.to.forEach((t, i) => { if (full[i]) DO.heap(g, ...t, m.size * full[i] / need, m.look); });
      if (hand) { g.setLineDash([7, 6]); g.lineWidth = 3; g.strokeStyle = '#ffd564'; m.to.forEach((t, i) => { if (full[i] < need) { oval(g, ...t, ...m.r); g.stroke(); } }); g.setLineDash([]); DO.handful(g, ...hand, m.look); }
    };
    const put = i => { full[i]++; hand = null; Sound.play(m.sound, .6); draw(); EFFECT([{ at: m.to[i], n: 12, look: m.look === 'curry' ? 'drop' : 'grain', col: m.look === 'curry' ? '#e9b13c' : '#fffaf1', size: 5, up: 90, wide: 70 }]); if (full.every(n => n === need)) { over = true; b.classList.add('right'); done(); } };
    const under = () => m.to.findIndex((t, i) => full[i] < need && Math.hypot((hand[0] - t[0]) / m.r[0], (hand[1] - t[1]) / m.r[1]) < 1.15);
    const b = spotAt(OX + m.from[0], OY + m.from[1], m.from[2], m.from[3], m.name, () => {});
    DO.drag(b, (px, py) => { if (over) return; hand = [px, py]; Sound.play('swish', .4); draw(); }, (px, py) => { if (hand) { hand = [px, py]; draw(); } },
      () => { if (!hand) return; const i = under(); if (i >= 0) return put(i); hand = null; draw(); speak(c.miss); }, () => { const i = full.findIndex(n => n < need); if (i >= 0) put(i); });
    poster.append(cv, b);
  },

  /* a sack along a road: out with paddy, back with rice */
  road(c, done) {
    const LEN = 240, dense = way => { const a = []; for (let i = 0; i < way.length - 1; i++) for (let k = 0; k < LEN / (way.length - 1); k++) { const f = k * (way.length - 1) / LEN; a.push([0, 1, 2].map(q => way[i][q] + (way[i + 1][q] - way[i][q]) * f)); } a.push(way.at(-1)); return a; };
    const out = dense(c.road.out), home = dense(c.road.home), [X, Y, RW, RH] = c.road.area, [cv, g] = sheet(X, Y, RW, RH), step = sometimes('swish', .35, 700);
    let way = out, k = 0, busy = false, over = false, held = false;
    const draw = () => {
      g.clearRect(X, Y, RW, RH); const [x, y, s] = way[k];
      if (held) { g.setLineDash([2, 11]); g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = '#fff3c4'; g.beginPath(); way.slice(k).forEach(p => g.lineTo(p[0], p[1])); g.stroke(); g.setLineDash([]); }
      DO.sack(g, x, y, s, way === home); b.style.left = OX + x - 45 + 'px'; b.style.top = OY + y - 45 + 'px';
    };
    const end = () => {
      if (way === home) { over = true; b.classList.add('right'); Sound.play('swish', .7); EFFECT([{ at: [way[k][0], way[k][1] - 20], n: 26, col: '#fffaf1', size: 6, up: 150, wide: 90 }]); return done(); }
      busy = true; held = false; draw(); cv.style.opacity = 0; Sound.play('clay', .5); b.hidden = true;        // at the mill
      setTimeout(() => { if (!b.isConnected) return; way = home; k = 0; busy = false; b.hidden = false; b.classList.remove('seen'); draw(); cv.style.opacity = 1; Sound.play('swish', .6); speak(c.back); }, 1500);
    };
    const go = to => { if (busy || over) return; if (to > k) { k = Math.min(way.length - 1, to); step(); } draw(); if (k === way.length - 1) end(); };
    const near = (px, py) => { let best = k, d = 1e9; for (let i = k; i < Math.min(way.length, k + 45); i++) { const q = Math.hypot(way[i][0] - px, way[i][1] - py); if (q < d) { d = q; best = i; } } if (best > way.length - 6) best = way.length - 1; return best; };
    const b = spotAt(OX, OY, 90, 90, c.road.name, () => {});
    DO.drag(b, () => { held = true; draw(); }, (px, py) => { if (held) go(near(px, py)); }, () => { held = false; if (!over) draw(); }, () => go(k + 60));
    cv.style.transition = 'opacity .5s'; draw(); poster.append(cv, b);
  },

  /* the knife along the plank: every stroke makes the edge brighter */
  sharpen(c, done) {
    const EDGE = [[101, 1326], [112, 1308], [133, 1290], [160, 1276], [196, 1262], [235, 1252], [274, 1247], [310, 1246]], [cv, g] = sheet(80, 1200, 260, 145), scrape = sometimes('cut', 1, 380); let far = 0, was = null, over = false;
    const draw = () => { const p = Math.min(1, far / 1500); g.clearRect(80, 1200, 260, 145); if (!p) return; g.save(); g.lineCap = g.lineJoin = 'round'; g.shadowColor = '#fff3c4'; g.shadowBlur = 14 * p; g.globalAlpha = .25 + .75 * p; g.lineWidth = 2 + 3 * p; g.strokeStyle = '#ffffff'; g.beginPath(); EDGE.forEach(q => g.lineTo(...q)); g.stroke(); g.restore(); };
    const rub = (d, x, y) => { if (over) return; const n = Math.floor(far / 110); far += Math.min(60, d); draw(); if (d > 3 && scrape.on !== false) noiseNow(); if (Math.floor(far / 110) > n) EFFECT([{ at: [x, y], n: 9, look: 'spark', col: ['#ffe9a8', '#ffc861'], size: 4.5, up: 130, wide: 110, ms: 700 }]); if (far >= 1500) { over = true; b.classList.add('right'); done(); } };
    let last = 0; const noiseNow = () => { const t = performance.now(); if (t - last > 330) { last = t; noise('cut'); } };
    const b = spotAt(OX + 215, OY + 1268, 270, 120, 'Rub along the blade to sharpen the knife', () => {});
    DO.drag(b, (x, y) => { was = [x, y]; }, (x, y) => { rub(Math.hypot(x - was[0], y - was[1]), x, y); was = [x, y]; }, () => {}, () => { for (let i = 0; i < 4; i++) rub(60, 160 + i * 30, 1262); });
    draw(); poster.append(cv, b);
  },

  /* the dough under your hands: back and forth, not too hard */
  knead(c, done) {
    const X = 372, Y = 568;                         // the hands stay as they are drawn. Only the dough moves, seen through the gap between them
    const gap = 'url(dough-gap.webp) 0 0/100% 100%', dough = el('div', { css: 'width:100%;height:100%;background:url(dough.webp) 0 0/100% 100%;transform-origin:52% 74%;transition:transform .16s ease-out' });
    const lump = el('div', { className: 'work', css: box(OX + 280, OY + 490, 210, 175) + `-webkit-mask:${gap};mask:${gap}` }, dough);
    let far = 0, was = null, over = false, told = 0; const press = sometimes('leaf', .35, 620);
    const lie = (dx = 0, k = 0) => { dough.style.transform = `skewX(${-dx * .42}deg) scale(${1 + k * .03},${1 + k * (.045 + Math.abs(dx) * .0035)})`; };      // squeezed from the sides, it swells up and leans
    const push = (d, dx, dt) => {
      if (over) return; lie(Math.max(-9, Math.min(9, dx * .1)), 1); press();
      if (d / dt > 1.9) { if (performance.now() - told > 2400) { told = performance.now(); speak(c.hurry); } return; }
      const n = Math.floor(far / 260); far += d; if (Math.floor(far / 260) > n) EFFECT([{ at: [X, Y + 50], n: 10, look: 'dust', col: '#fffaf0', size: 8, up: 70, wide: 120, fall: 120 }]);
      if (far >= 1500) { over = true; lie(); b.classList.add('right'); done(); }
    };
    let when = 0; const b = spotAt(OX + X, OY + Y, 230, 150, 'Knead the dough', () => {});
    DO.drag(b, (x, y) => { was = [x, y]; when = performance.now(); lie(0, 1); }, (x, y) => { const t = performance.now(), dt = Math.max(8, t - when); if (dt < 14) return; push(Math.hypot(x - was[0], y - was[1]), x - X, dt); was = [x, y]; when = t; }, () => { if (!over) lie(); }, () => { push(130, 40, 200); setTimeout(() => lie(), 200); });
    poster.append(lump, b);
  },

  /* hold, and something runs: c.hold says what (HOLDS below), where, and for how long */
  hold(c, done) {
    const m = c.hold, [x, y, w, h] = m.area, [cv, g] = sheet(x, y, w, h), sound = sometimes(m.sound, .6, m.gap || 1600); let p = 0, on = false, over = false, last = 0, tail = 0;
    const show = now => { g.clearRect(x, y, w, h); HOLDS[m.kind](g, p, on ? 1 : tail, now / 1000); };
    const step = now => {
      if (!cv.isConnected) return; const dt = Math.min(50, now - last) / 1000; last = now;
      if (on) { p = Math.min(1, p + dt / m.secs); tail = 1; sound(); if (p === 1) { on = false; over = true; b.forEach(q => { q.classList.remove('seen'); q.classList.add('right'); }); if (m.fizz) { noise('fizz'); poster.classList.add('fizzing'); setTimeout(() => poster.classList.remove('fizzing'), 3600); } done(); } } else tail = Math.max(0, tail - dt * 4);
      show(now); if (on || tail) requestAnimationFrame(step);
    };
    const go = () => { if (over || on) return; on = true; last = performance.now(); if (!tail) requestAnimationFrame(step); }, letGo = () => { if (!on) return; on = false; b.forEach(q => q.classList.remove('seen')); speak(c.wait); };
    const b = m.at.map(q => holdable(...q, m.name, go, letGo)); show(0); poster.append(cv, ...b);
  },

  /* first find what could do the job, then do the job with it */
  mend(c, done) {
    things(c, c.pins, (p, left, b) => { if (!p.right) return; poster.querySelectorAll('.spot').forEach(e => e.remove()); void b; ACTS.hold(c, done); });
  },
});

/* what runs while you hold: p = how much is done, on = 1 while it runs, t = seconds */
const HOLDS = {
  /* the old press, whole again: even holes, even strings */
  press(g, p, on, t) { for (let row = 0; row < 3; row++) for (let i = 0; i < 11; i++) { const x = 280 + (i - 5) * (13.5 - Math.abs(row - 1) * 2), k = row * 11 + i; if (p) DO.string(g, x + Math.sin(t * 9 + k) * on * .8, 1192 + row * 9, p * (60 + 4 * Math.sin(k * 3)), k); } },
  bag(g, p, on, t) {
    const n = Math.floor(p * 240), at = (i, q) => { const a = i * .13 + q * 2.1, r = Math.sqrt(i / 240); return [790 + Math.cos(a) * 88 * r + Math.cos(a * 3.7 + q) * 17, 1142 + Math.sin(a) * 25 * r + Math.sin(a * 3.7 + q) * 7 - 12 * p * (1 - r)]; };
    g.lineCap = 'round'; g.lineJoin = 'round'; for (let i = 0; i < n; i += 5) for (let q = 0; q < 3; q++) for (const [w, s] of [[4.6, '#a57c6c'], [2.9, '#fffaf0']]) { g.lineWidth = w; g.strokeStyle = s; g.beginPath(); for (let k = i; k <= Math.min(n, i + 6); k++) g.lineTo(...at(k, q)); g.stroke(); }      // piece by piece, so that each string lies on the one before
    if (on) for (let i = 0; i < 6; i++) DO.string(g, 772 + i * 5, 1082, 48, i + t * 2, 790 + Math.cos(p * 46 + i) * 70 * Math.sqrt(p));
  },
  toddy(g, p, on, t) {
    const rx = 84 + 34 * p, ry = 22 + 9 * p, y = 1303 - 8 * p;
    if (p) { oval(g, 712, y, rx, ry); g.fillStyle = '#fffdf6'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = '#a98f86'; g.stroke(); for (let i = 0; i < 34; i++) { const a = i * 2.4, r = .55 + .4 * ((i * 7) % 10) / 10; oval(g, 712 + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, 3 + i % 4, 2 + i % 3); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1; g.stroke(); } }
    if (on) { g.save(); g.globalAlpha = on; g.beginPath(); g.moveTo(712, 1122); g.bezierCurveTo(738, 1100, 772, 1096, 780, 1110); g.bezierCurveTo(752, 1132, 742, 1180, 736 + Math.sin(t * 14) * 2, y); g.lineTo(704 + Math.sin(t * 11) * 2, y); g.bezierCurveTo(704, 1220, 706, 1160, 712, 1122); g.fillStyle = '#fffdf6'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#6b4a4c'; g.stroke(); oval(g, 720, y + 1, 30, 9); g.fill(); g.strokeStyle = '#d9c8bb'; g.lineWidth = 2.4; for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i / 3) % 1; g.beginPath(); g.moveTo(714 + i * 7, 1135 + q * 120); g.lineTo(713 + i * 7, 1165 + q * 120); g.stroke(); } for (let i = 0; i < 2; i++) { const q = (t * 1.3 + i / 2) % 1; g.globalAlpha = on * (1 - q); oval(g, 720, y, 20 + q * 66, 6 + q * 17); g.stroke(); } g.restore(); }
  },
  /* three cups, going down together */
  cups(g, p, on, t) {
    if (!p) return;
    for (const [x, y, rx, ry] of [[283, 1577, 27, 9], [494, 1601, 28, 9], [706, 1605, 28, 9]]) {
      g.save(); oval(g, x, y, rx, ry); g.fillStyle = '#6b3d28'; g.fill(); g.clip(); oval(g, x, y + 1 + 9 * p, rx * (1 - .5 * p), ry * (1 - .45 * p)); if (p < .97) { g.fillStyle = '#fffdf6'; g.fill(); } g.restore(); oval(g, x, y, rx, ry); g.lineWidth = 2; g.strokeStyle = '#3d2220'; g.stroke();
    }
    g.fillStyle = '#fffaf0'; g.strokeStyle = '#6b4a4c'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { const q = (t * .9 + i / 6) % 1; g.globalAlpha = on * Math.min(1, (1 - q) * 3); oval(g, 236 + i * 7, 1566 + q * 70, 2.6, 4); g.fill(); g.stroke(); }
    g.globalAlpha = 1;
  },
};
