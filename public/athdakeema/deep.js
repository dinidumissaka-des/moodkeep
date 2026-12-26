/* Looking around, and the leaves that hang in front. The drawing itself is one solid picture: nothing here bends it. */
const Deep = (() => {
  const near = el('div', { id: 'near' }); near.setAttribute('aria-hidden', 'true'); $('#petals').before(near);
  const aim = { x: 0, y: 0, t: -1e9, mouse: false }, ptr = { held: false }; let last = 0;

  /* ---------- leaves that hang in front of everything ---------- */
  // a scene names its own in `hang`, as { corner: plant }, and only where that plant would really grow. Indoors there are none
  let hung = '';
  function leaves(i) {
    const key = i === null ? '' : story.id + i; if (key === hung) return; hung = key;
    for (const o of near.children) { o.classList.add('gone'); setTimeout(() => o.remove(), 1000); }
    if (i === null || calm || !story.scenes[i].hang) return;
    const c = story.scenes[i], v = sight(i + 1), w = innerWidth, h = innerHeight, size = Math.min(w > 800 ? w * .3 : w * .5, h * .5);
    const flat = (x, y, a, b) => [w / 2 + (x - v.x) * v.s, h / 2 + (y - v.y) * v.s, a * v.s, b * v.s], shut = [];
    for (const [x, y, w, h] of handsOn(c)) shut.push(flat(OX + x, OY + y, w, h));
    for (const p of c.pins || []) shut.push(flat(OX + p.x - (p.w || 60) / 2, OY + p.y - (p.h || 60) / 2, p.w || 60, p.h || 60));
    for (const k of [c.near, ...(c.keep || [])]) if (k) shut.push(flat(OX + k[0], OY + k[1], k[2], k[3]));
    const [mx, my] = story.marks[i]; shut.push(flat(mx - 60, my - 60, 120, 120));
    const price = (l, t) => { const x = l ? 0 : w - size * .7, y = t ? 0 : h - size * .62; return shut.reduce((n, [a, b, d, e]) => n + Math.max(0, Math.min(x + size * .7, a + d) - Math.max(x, a)) * Math.max(0, Math.min(y + size * .62, b + e) - Math.max(y, b)), 0) / (size * size) + (t ? .05 : 0); };
    Object.entries(c.hang).forEach(([corner, name], n) => {          // left out where it would cover something people need to see or touch
      const t = corner[0] === 't', l = corner[1] === 'l', up = name !== 'palm', at = v.y + (t ? size * .3 - h / 2 : h / 2 - size * .3) / v.s - OY;
      if (price(l, t) > .17 || at < c.show[1] || at > c.show[1] + c.show[3]) return;      // a tall screen also shows other places: no plant over those
      const img = el('img', { src: `leaf-${name}.webp`, alt: '', css: `--turn:${t ? (up ? 150 : 0) : up ? 24 : 0}deg;${t && !up ? '--flip:-1;' : ''}` });
      const o = el('div', { className: `sprig ${l ? 'l' : 'r'} ${t ? 't' : 'b'}`, css: `width:${size}px;height:${size}px;--side:${l ? 1 : -1}` + (n ? ';filter:blur(1.6px)' : '') }, el('div', {}, el('span', { css: `animation-delay:${-n * 2.1}s` }, img))); o.pull = Math.min(1, w / 1300) * (n ? 175 : 130);
      o.classList.add('gone'); near.append(o); void o.offsetWidth; requestAnimationFrame(() => o.classList.remove('gone'));
    });
  }

  /* ---------- every frame ---------- */
  const ease = (a, b, dt, ms) => a + (b - a) * (1 - Math.exp(-dt / ms));
  function step(now) {
    requestAnimationFrame(step); if (calm || !story || !poster || !studio.hidden) return;
    const dt = Math.min(80, now - (last || now)); last = now;
    const idle = now - aim.t > 3500, scene = mode === 'tell' || mode === 'touch';
    // the camera looks towards the mouse, and wanders a little by itself when there is none. It holds still while something is pressed
    if (!free && !ptr.held) {
      const by = aim.mouse && aim.t > 0 && aim.t < Infinity, x = by ? aim.x : Math.sin(now / 4300) * .5, y = by ? aim.y : Math.cos(now / 5600) * .5;
      const a = ease(pan.x, x, dt, 330), b = ease(pan.y, y, dt, 330);
      if (Math.abs(a - pan.x) + Math.abs(b - pan.y) > .0003) { pan.x = a; pan.y = b; glide(); }
    }
    // when a scene is taller than the screen, going near the top or bottom edge looks further up or down;
    // without a pointer the view drifts by itself. It holds still while someone is on a thing, so that nothing slides away from under them
    if (scene && !free && !ptr.held && !on?.isConnected) {
      const to = aim.t === Infinity ? aim.y : !idle ? (aim.y < -.6 ? -1 : aim.y > .6 ? 1 : tilt) : mode === 'touch' && aim.mouse && aim.t > 0 ? tilt : mode === 'tell' && run ? 1.8 * Math.min(1, (run.t - run.from) / (run.to - run.from)) - .9 : Math.sin(now / 4200);
      const t = ease(tilt, to, dt, 420); if (Math.abs(t - tilt) > .0004) { tilt = t; glide(); }
    }
    for (const o of near.children) o.firstChild.style.transform = `translate(${(-pan.x * o.pull).toFixed(1)}px,${(-pan.y * .6 * o.pull).toFixed(1)}px)`;
  }

  /* ---------- the pointer ---------- */
  let on = null;                                                    // the thing under it
  function point(e) {
    aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1; aim.t = performance.now(); aim.mouse = e.pointerType === 'mouse'; ptr.held = !!e.buttons;
    const b = e.target.closest?.('.poster .spot,.pin'); if (b === on) return; on = b;
    if (b?.matches('.spot') && aim.mouse && performance.now() - (point.t || 0) > 500) { point.t = performance.now(); Sound.play('leaf', .13); }
  }
  for (const n of ['pointermove', 'pointerdown']) addEventListener(n, point, { passive: true });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { ptr.held = false; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { aim.t = -1e9; ptr.held = false; });
  // with the keyboard, look towards the thing that has the focus
  stage.addEventListener('focusin', e => { const b = e.target, r = story?.rects[at]; if (!r || !b.matches('.poster .spot,.poster .pin') || !b.matches(':focus-visible')) return; aim.x = 0; aim.y = Math.max(-1, Math.min(1, (parseFloat(b.style.top) + (parseFloat(b.style.height) || 0) / 2 - r[1]) / r[3] * 2 - 1)); aim.t = Infinity; });
  stage.addEventListener('focusout', () => { if (aim.t === Infinity) aim.t = performance.now(); });
  addEventListener('resize', () => { const h = hung; if (h) { hung = ''; leaves(at); } });
  addEventListener('DOMContentLoaded', () => requestAnimationFrame(step));      // once every script is there
  return { leaves };
})();
