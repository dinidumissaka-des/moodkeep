/* Small things that jump out of a place and fall again: grains, drops, chips, sparks, flour.
   EFFECT([{ at, n, look, col, size, up, wide, ms, fall }]), in the units of the drawing. Drawn on one canvas that is thrown away afterwards. */
const EFFECT = (() => {
  const INK = '#4a2430', r = (a, b) => a + Math.random() * (b - a);
  const LOOK = {
    grain: (g, s) => { g.beginPath(); g.ellipse(0, 0, s, s * .45, 0, 0, 7); g.fill(); g.stroke(); },
    drop: (g, s) => { g.beginPath(); g.moveTo(0, -s * 1.5); g.quadraticCurveTo(s * 1.1, s * .1, 0, s * .8); g.quadraticCurveTo(-s * 1.1, s * .1, 0, -s * 1.5); g.fill(); g.stroke(); },
    chip: (g, s) => { g.beginPath(); g.moveTo(-s, -s * .3); g.lineTo(s, -s * .1); g.lineTo(s * .6, s * .4); g.lineTo(-s * .8, s * .3); g.closePath(); g.fill(); g.stroke(); },
    spark: (g, s) => { g.lineWidth = s * .5; g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); },
    dust: (g, s) => { g.globalAlpha *= .6; g.beginPath(); g.arc(0, 0, s, 0, 7); g.fill(); },
  };
  return list => {
    if (calm) return;                                // nothing flies for people who asked for less motion
    for (const { at: [x, y], n = 18, look = 'grain', col, size = 6, up = 170, wide = 90, ms = 1300, fall = 420 } of list) {
      const w = wide * 1.3 + 40, top = up * .6 + 40, h = top + 220, cv = el('canvas', { className: 'work fx', width: Math.round(w * 3), height: Math.round(h * 1.5), css: box(OX + x - w, OY + y - top, w * 2, h) }), g = cv.getContext('2d');
      const all = Array.from({ length: n }, (_, i) => ({ vx: r(-1, 1) * wide, vy: -r(.45, 1) * up, x: r(-10, 10), s: size * r(.75, 1.15), a: r(0, 6), w: r(-7, 7), c: Array.isArray(col) ? col[i % col.length] : col })); let t0 = 0;
      const step = now => {
        if (!cv.isConnected) return; t0 ||= now; const k = (now - t0) / ms, t = (now - t0) / 1000; if (k >= 1) return cv.remove();
        g.setTransform(1.5, 0, 0, 1.5, 0, 0); g.clearRect(0, 0, w * 2, h);
        for (const q of all) { g.save(); g.translate(w + q.x + q.vx * t, top + q.vy * t + fall * t * t / 2); if (look !== 'drop') g.rotate(q.a + q.w * t); g.globalAlpha = Math.min(1, (1 - k) * 3); g.fillStyle = q.c; g.strokeStyle = INK; g.lineWidth = Math.min(1.4, q.s * .22); LOOK[look](g, q.s); g.restore(); }
        requestAnimationFrame(step);
      };
      poster.append(cv); requestAnimationFrame(step);
    }
  };
})();
