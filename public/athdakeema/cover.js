/* The landing page: a triptych. The chosen story is in the round window, the other two are the wings beside it. */
const Front = (() => {
  const box = $('#cover'), win = $('#window'), name = $('#coverTitle'), ns = 'http://www.w3.org/2000/svg';
  const pic = (href, w, h) => `<image href="${esc(href)}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`;
  const flower = (x, y) => `<g transform="translate(${x - 11} ${y - 11}) scale(.74)">${FLOWER.replace(/<\/?svg[^>]*>/g, '')}</g>`;
  win.innerHTML = `<svg viewBox="0 0 480 440" aria-hidden="true"><defs>
    <clipPath id="round"><path d="M118.3 412A214 214 0 1 1 361.7 412Z"/></clipPath>
    <pattern id="rays" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="13" height="13" class="a"/><rect width="6" height="13" class="b"/></pattern>
    <pattern id="yars" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="13" height="13" class="a"/><rect width="6" height="13" class="b"/></pattern></defs>
    <path class="rim" d="M6 66H474V424H6Z"/><path class="rule" fill="url(#rays)" d="M14 74H240V416H14Z"/><path class="rule" fill="url(#yars)" d="M240 74H466V416H240Z"/>
    <path class="rim" d="M106 424A230 230 0 1 1 374 424Z"/><path class="sky" d="M118.3 412A214 214 0 1 1 361.7 412Z"/>
    <g clip-path="url(#round)" class="view"></g><path class="line" d="M118.3 412A214 214 0 1 1 361.7 412Z"/>
    ${[[30, 90], [450, 90], [30, 400], [450, 400]].map(p => flower(...p)).join('')}</svg>`;
  const view = $('.view', win);

  const wings = STORIES.map((s, i) => {
    const b = el('button', { className: 'wing', onclick: () => openStory(s) }); b.setAttribute('aria-label', `${s.pick}: ${s.title}`);
    b.innerHTML = `<svg viewBox="0 0 190 360" aria-hidden="true"><defs><clipPath id="wing${i}"><path d="M16 344V130C16 66 66 34 174 20V344Z"/></clipPath></defs>
      <path class="rim" d="M4 36L186 5V356H4Z"/><path class="corner" d="M10 41L70 31C36 48 14 78 10 116Z"/>
      <g clip-path="url(#wing${i})"><g class="turn">${pic(`side-${s.cut}.webp`, 206, 360)}</g></g><path class="line" d="M16 344V130C16 66 66 34 174 20V344Z"/>${flower(26, 52)}</svg>`;
    b.append(el('span', { textContent: s.pick })); $('#picks').append(b); return b;
  });

  let shown = null;
  function show(now) {                                 // put a story, or somebody's own memory, in the window
    const own = !STORIES.includes(now), sides = STORIES.filter(s => s !== now).slice(0, 2);
    wings.forEach((b, i) => { const k = sides.indexOf(STORIES[i]); b.hidden = k < 0; b.classList.toggle('r', k === 1); });
    box.style.setProperty('--c', now.tint || '#8a3f4d'); win.setAttribute('aria-label', `Begin: ${now.title}`);
    const src = own ? now.scenes.find(c => c.photo)?.photo || '' : `win-${now.cut}.webp`; if (src === shown) return; shown = src;
    const g = document.createElementNS(ns, 'g'), old = [...view.children]; g.innerHTML = src ? pic(src, 480, 480) : `<g transform="translate(120 110) scale(8)">${FLOWER.replace(/<\/?svg[^>]*>/g, '')}</g>`; view.append(g);
    if (calm || !old.length) return old.forEach(o => o.remove());
    g.animate([{ opacity: 0, transform: 'scale(1.16)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.2,.7,.2,1)' }).finished.finally(() => old.forEach(o => o.remove()));
  }
  const mid = { x: 0, y: 0, r: 1 };                    // the round window: its middle and how wide it is
  function fit() {                                     // the title is as wide as the triptych, on one line
    const phone = innerWidth <= 800; name.style.fontSize = ''; name.style.whiteSpace = phone ? '' : 'nowrap';
    if (!phone) { name.style.fontSize = '100px'; const wide = win.offsetWidth * 1.8; name.style.fontSize = Math.min(100 * wide / name.offsetWidth, innerHeight * .125, 128) + 'px'; }
    mid.x = win.offsetLeft + win.offsetWidth / 2; mid.y = win.offsetTop + win.offsetHeight * .52; mid.r = win.offsetWidth * .435;
    box.style.transformOrigin = `${mid.x}px ${mid.y}px`;
  }
  new MutationObserver(fit).observe(name, { childList: true }); addEventListener('resize', fit); document.fonts?.ready.then(fit);

  function go(p) {                                     // p: how far we scrolled into the story, 0 to 1. The scene opens inside the window, and the window grows until we are through it
    box.hidden = p >= 1; if (box.hidden) return;
    if (calm) { box.style.opacity = 1 - p; return; }
    const far = Math.hypot(Math.max(mid.x, innerWidth - mid.x), Math.max(mid.y, innerHeight - mid.y)) / mid.r * 1.08, hole = mid.r * Math.min(1, Math.max(0, p - .06) / .5);
    box.style.scale = far ** (p * p * (3 - 2 * p)); box.style.overflow = p ? 'hidden' : '';
    box.style.maskImage = box.style.webkitMaskImage = hole ? `radial-gradient(circle at ${mid.x}px ${mid.y}px,transparent ${hole * .9}px,#000 ${hole}px)` : '';
  }
  box.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm) return; box.style.setProperty('--px', e.clientX / innerWidth * 2 - 1); box.style.setProperty('--py', e.clientY / innerHeight * 2 - 1); }, { passive: true });

  /* the opening: a thread is drawn, a circle of paper opens with the name on it, and grows into the page */
  const intro = $('#intro'), over = () => intro.remove();
  if (calm) over(); else { intro.addEventListener('animationend', e => { if (e.target === intro) over(); }); for (const n of ['pointerdown', 'wheel', 'keydown']) addEventListener(n, over, { once: true, passive: true }); }
  return { show, go, fit };
})();
