/* What your hands do in the rice story. */
const sheet = (x, y, w, h) => { const c = el('canvas', { className: 'work', width: w * 2, height: h * 2, css: box(OX + x, OY + y, w, h) }), g = c.getContext('2d'); g.scale(2, 2); g.translate(-x, -y); return [c, g]; };
const toDraw = e => { const [x, y] = toArt(e.clientX, e.clientY); return [x - OX, y - OY]; };
const oval = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); };
/* a part of the drawing that you hold: down starts, up ends; the space and enter keys do the same */
function holdable(x, y, w, h, label, go, letGo) {
  const b = spotAt(OX + x, OY + y, w, h, label, () => {}); b.style.touchAction = 'none'; b.oncontextmenu = e => e.preventDefault();
  b.onpointerdown = e => { b.setPointerCapture(e.pointerId); b.classList.add('seen'); go(); };
  b.onpointerup = b.onpointercancel = b.onblur = letGo;
  b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); go(); } }; b.onkeyup = letGo;
  return b;
}
const sometimes = (name, k, gap) => { let last = 0; return () => { const t = performance.now(); if (t - last > gap) { last = t; Sound.play(name, k); } }; };

Object.assign(ACTS, {
  /* the kulla: move the rice from side to side until the stone shows */
  swirl(c, done) {
    const X = 372, Y = 627, RX = 128, RY = 44, sx = 322, sy = 636, [cv, g] = sheet(230, 570, 290, 115), swish = sometimes('swish', .5, 900);
    const grains = Array.from({ length: 900 }, () => { const v = Math.random() * 2 - 1; return { u: Math.random() * 2 - 1, v, a: Math.random() * 3.1, f: .7 + Math.random() * .6 }; }).sort((a, b) => a.v - b.v);
    let way = 0, out = false, held = null;
    const draw = () => {
      g.clearRect(230, 570, 290, 115); g.save(); oval(g, X, Y, RX, RY); g.clip(); g.fillStyle = '#f6e3cf'; g.fillRect(230, 570, 290, 115);
      const open = Math.min(1, way / 620) * 13;
      if (!out && open > 1) { g.fillStyle = '#6d625e'; g.strokeStyle = '#38222a'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx - 6, sy + 2); g.lineTo(sx - 3, sy - 4); g.lineTo(sx + 4, sy - 4); g.lineTo(sx + 7, sy + 1); g.lineTo(sx + 2, sy + 5); g.closePath(); g.fill(); g.stroke(); }
      g.lineWidth = .7; g.strokeStyle = '#cfa88f'; g.fillStyle = '#fffaf1';
      for (const p of grains) { const x = X + p.u * RX * Math.sqrt(1 - p.v * p.v), y = Y + p.v * RY; if (!out && Math.hypot(x - sx, (y - sy) * 1.5) < open) continue; g.beginPath(); g.ellipse(x, y, 4.4, 2.1, p.a, 0, 7); g.fill(); g.stroke(); }
      g.restore();
    };
    const move = d => {
      if (out) return;
      for (const p of grains) { p.u += d / RX * p.f; if (p.u > 1) p.u -= 2; if (p.u < -1) p.u += 2; p.a += d * .02 * p.f; }
      const was = way; way += Math.min(40, Math.abs(d)); swish(); draw();
      if (was < 620 && way >= 620) {
        speak(c.found); b.classList.add('seen');
        const s = spotAt(OX + sx, OY + sy, 40, 34, 'The tiny stone', () => { out = true; s.remove(); b.remove(); draw(); noise('tick'); if (!muted) play(...c.clip, () => {}, () => {}); done(); });
        poster.append(s);
      }
    };
    const b = spotAt(OX + X, OY + Y, 300, 118, 'Move the kulla from side to side', () => {});
    b.style.touchAction = 'none'; b.onpointerdown = e => { b.setPointerCapture(e.pointerId); held = toDraw(e)[0]; b.classList.add('seen'); };
    b.onpointermove = e => { if (held === null) return; const x = toDraw(e)[0]; move(x - held); held = x; }; b.onpointerup = b.onpointercancel = () => held = null;
    b.onkeydown = e => { const d = { ArrowLeft: -40, ArrowRight: 40, Enter: 40, ' ': -40 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); for (let i = 0; i < 4; i++) move(d); } };
    draw(); poster.append(cv, b);
  },

  /* the nambiliya: go round in the water, without hurrying */
  wash(c, done) {
    const X = 739, Y = 603, RX = 126, RY = 44, [cv, g] = sheet(600, 545, 280, 116), splash = sometimes('wash', .55, 1900);
    const husks = Array.from({ length: 12 }, (_, i) => ({ a: i * 2.4, r: .2 + (i * .37) % .6 }));
    let turn = 0, spin = 0, held = null, last = 0, warned = 0, over = false;
    const draw = () => {
      g.clearRect(600, 545, 280, 116); const p = Math.min(1, turn / 16);
      g.lineCap = 'round'; g.lineWidth = 2.2;
      if (turn) for (let k = 0; k < 6; k++) { const r = .25 + k * .13; g.strokeStyle = `rgba(255,250,240,${.75 - k * .07})`; g.beginPath(); g.ellipse(X, Y, RX * r, RY * r, 0, spin * (1.1 - k * .08) + k, spin * (1.1 - k * .08) + k + 1.9); g.stroke(); }
      g.strokeStyle = '#4a2430'; g.lineWidth = .8;
      husks.forEach(h => { const r = h.r + (.93 - h.r) * p, a = h.a + spin; g.globalAlpha = p > .8 ? (1 - p) * 5 : 1; g.fillStyle = '#b57a3c'; g.beginPath(); g.ellipse(X + Math.cos(a) * RX * r, Y + Math.sin(a) * RY * r, 5, 2.3, a, 0, 7); g.fill(); g.stroke(); }); g.globalAlpha = 1;
    };
    const go = (d, secs) => {
      if (over) return; spin += d; splash();
      if (Math.abs(d) / secs > 13) { if (performance.now() - warned > 2500) { warned = performance.now(); speak(c.hurry); } } else turn += Math.abs(d);
      draw(); if (turn >= 16) { over = true; b.classList.add('right'); done(); }
    };
    const angle = e => { const [x, y] = toDraw(e); return Math.atan2((y - Y) / RY, (x - X) / RX); };
    const b = spotAt(OX + X, OY + Y, 290, 124, 'Wash the rice, round and round', () => {});
    b.style.touchAction = 'none'; b.onpointerdown = e => { b.setPointerCapture(e.pointerId); held = angle(e); last = e.timeStamp; b.classList.add('seen'); };
    b.onpointermove = e => { if (held === null || e.timeStamp - last < 12) return; const a = angle(e); let d = a - held; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; go(d, Math.max(.012, (e.timeStamp - last) / 1000)); held = a; last = e.timeStamp; };
    b.onpointerup = b.onpointercancel = () => held = null;
    b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(1.6, 1); } };
    draw(); poster.append(cv, b);
  },

  /* water over the rice, up to the first joint of the finger */
  level(c, done) {
    const TIP = 966, JOINT = 933, [cv, g] = sheet(60, 800, 360, 210), hand = new Path2D('M60 780L110 848 118 885 130 906 145 916 163 923 185 926 198 924 202 918 208 945 213 961 219 968 230 970 237 962 237 944 231 900 232 850 226 824 205 790 100 750Z');
    let h = 0, hold = false, over = false, away = false, last = 0; const pour = sometimes('pour', .6, 3400);
    const draw = now => {
      g.clearRect(60, 800, 360, 210); const line = TIP - h;
      if (h > .5) {
        g.save(); oval(g, 242, 911, 169, 88); g.clip();                                  // the mouth of the pot
        const rx = 158 + h * .16, y = 938 - h; oval(g, 242, y, rx, 60); g.fillStyle = 'rgba(150,186,190,.5)'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,250,240,.9)'; g.stroke();
        g.fillStyle = 'rgba(150,186,190,.5)'; g.beginPath(); g.ellipse(242, y, rx, 60, 0, 0, Math.PI); g.ellipse(242, 938, 158, 62, 0, Math.PI, 0, true); g.fill();
        g.strokeStyle = 'rgba(255,250,240,.7)'; g.lineWidth = 1.6; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(300 - k * 60, y + 14 + k * 12, 34, 7, 0, .3, 2.2); g.stroke(); }
        g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.rect(60, 700, 360, line - 700); g.clip(); g.fillStyle = '#000'; g.fill(hand); g.restore();      // the hand stays dry above the water
        g.strokeStyle = '#fffaf0'; g.lineWidth = 2.4; oval(g, 223 - h * .24, line, 15, 4); g.stroke();
      }
      g.setLineDash([4, 4]); g.strokeStyle = '#ffd564'; g.lineWidth = 3; oval(g, 215, JOINT, 19, 6); g.stroke(); g.setLineDash([]);
      if (hold) { const w = Math.sin(now / 70) * 1.5; for (const [k, s] of [[13, '#6b3a3c'], [10, '#a9c6c8']]) { g.lineWidth = k; g.strokeStyle = s; g.beginPath(); g.moveTo(352, 800); g.quadraticCurveTo(346 + w, 870, 338 + w, 940 - h); g.stroke(); } }
    };
    const step = now => {
      if (!cv.isConnected) return; const dt = Math.min(50, now - last) / 1000; last = now;
      if (hold) { h = Math.min(70, h + dt * 15); pour(); if (h > 56) { hold = false; away = true; speak(c.more); } }
      else if (away) { h = Math.max(0, h - dt * 45); if (!h) away = false; }
      draw(now); if (hold || away) requestAnimationFrame(step);
    };
    const go = () => { if (over || hold || away) return; hold = true; last = performance.now(); requestAnimationFrame(step); };
    const letGo = () => {
      if (!hold) return; hold = false; const off = TIP - h - JOINT; draw(0);
      if (off > 7) return speak(c.less);
      if (off < -11) { away = true; last = performance.now(); speak(c.more); return void requestAnimationFrame(step); }
      over = true; b.classList.remove('seen'); b.classList.add('right'); done();
    };
    const b = holdable(242, 912, 345, 185, 'Hold to pour the water', go, letGo); draw(0); poster.append(cv, b);
  },

  /* the hearth: hold the wood to feed the fire, and keep the flames between weak and strong */
  fire(c, done) {
    const [cv, g] = sheet(600, 800, 230, 240), crackle = sometimes('wood', .45, 1100);
    let heat = .3, hold = false, begun = false, kept = 0, said = '', last = performance.now(), over = false;
    const flame = (x, y, w, h, s) => { g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * 1.3, y - h * .45, x - w * .1, y - h * .55, x + s, y - h); g.bezierCurveTo(x + w * .3, y - h * .6, x + w * 1.3, y - h * .4, x + w, y); g.quadraticCurveTo(x, y + w * .5, x - w, y); };
    const tell = k => { if (said !== k) { said = k; speak(c[k]); } };
    const step = now => {
      if (!cv.isConnected) return; const dt = Math.min(50, now - last) / 1000; last = now;
      heat = Math.max(.08, Math.min(1, heat + dt * (hold ? .34 : over ? (.6 - heat) : begun || heat > .2 ? -.13 : 0))); if (hold) crackle();
      g.clearRect(600, 800, 230, 240);
      [[662, .7, 13], [748, .75, 13], [686, 1, 16], [728, .95, 16], [707, 1.2, 18]].forEach(([x, k, w], i) => {
        const h = heat * 135 * k * (1 + .12 * Math.sin(now / 95 + i * 2)), s = Math.sin(now / 140 + i) * 5 * heat, ww = w * (.6 + heat * .5);
        flame(x, 1004, ww, h, s); g.fillStyle = '#d8582a'; g.fill(); g.strokeStyle = '#6b2f2a'; g.lineWidth = 1.6; g.stroke();
        flame(x, 1003, ww * .58, h * .6, s * .6); g.fillStyle = '#f6b84c'; g.fill();
      });
      Sound.level('bed', .5 + heat * 1.6);
      if (!over) {
        if (heat > .86) tell('strong'); else if (heat < .16) tell('weak');
        else if (heat > .4 && heat < .76) { kept += dt; if (kept > .8 && said !== 'steady') tell('steady'); if (kept > 4.2) { over = true; b.classList.add('right'); done(); } }
      }
      requestAnimationFrame(step);
    };
    const b = holdable(690, 1055, 260, 120, 'Hold the firewood to push it in', () => { hold = begun = true; }, () => { hold = false; b.classList.remove('seen'); });
    poster.append(cv, b); requestAnimationFrame(step);
  },

  /* the spoon and the pot: look, wait, come back and look again */
  taste(c, done) {
    let k = 0, over = false;
    const spoon = spotAt(OX + 275, OY + 1178, 180, 158, 'Lift a little rice with the spoon', () => {
      if (over) return; poster.querySelectorAll('.close').forEach(e => e.remove());
      poster.append(el('img', { className: 'close', src: `spoon-${k + 1}.webp`, alt: '', css: box(OX + 175, OY + 1072, 200, 200) })); Sound.play('spoon', .8);
      if (k === 2) { over = true; spoon.classList.add('right'); pot.remove(); if (!muted) play(...c.clip, () => {}, () => {}); done(c.looks[k]); } else speak(c.looks[k]);
    });
    const pot = spotAt(OX + 238, OY + 1290, 400, 96, 'Let the pot cook a little longer', () => {
      poster.querySelectorAll('.close').forEach(e => e.remove()); Sound.play('bubble', .8);
      if (k === 3) { k = 0; return speak('A new pot. Hard grains, and plenty of water.'); }
      speak(c.longer[k]); k++;
      for (let i = 0; i < 5; i++) { const p = el('i', { className: 'puff once', css: `left:${OX + 110 + i * 48}px;top:${OY + 1210}px;animation-delay:${i * .12}s` }); poster.append(p); setTimeout(() => p.remove(), 3000); }
    });
    poster.append(pot, spoon);
  },
});
