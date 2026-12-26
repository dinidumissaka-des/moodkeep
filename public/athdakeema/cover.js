/* The landing page: three round windows, all the same size, one for each story. Touching a window goes straight into its story.
   A memory somebody made or shared has the page to itself, with its own title and button. */
const Front = (() => {
  const box = $('#cover'), row = $('#picks'), one = $('#window');
  const WORDS = { title: $('#coverTitle').textContent, text: $('#coverText').textContent, credit: $('#credit').textContent };
  const ROUND = 'M118.3 412A214 214 0 1 1 361.7 412Z', bare = FLOWER.replace(/<\/?svg[^>]*>/g, '');
  const flower = (x, y) => `<g class="fl" transform="translate(${x - 18} ${y - 18}) scale(1.2)">${bare}</g>`;
  
  let made = 0;
  function frame(src) {                                // a round window in a patterned frame, with a flower in each corner
    const id = 'win' + made++, h = el('span', { className: 'frame-in' }), rays = (k, turn) => `<pattern id="${id + k}" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(${turn})"><rect width="16" height="16" class="b"/>${[0, 90, 180, 270].map(a => `<path d="M8 2.5C10.5 5 10.5 7 8 8C5.5 7 5.5 5 8 2.5Z" class="a" transform="rotate(${a} 8 8)"/>`).join('')}<circle cx="0" cy="0" r="1.3" class="a"/><circle cx="16" cy="0" r="1.3" class="a"/><circle cx="0" cy="16" r="1.3" class="a"/><circle cx="16" cy="16" r="1.3" class="a"/></pattern>`;
    h.innerHTML = `<svg viewBox="0 0 480 430" aria-hidden="true"><defs><clipPath id="${id}"><path d="${ROUND}"/></clipPath>${rays('l', 0)}${rays('r', 0)}</defs>
      <path class="rim" d="M6 66H474V424H6Z"/><path class="rule" fill="url(#${id}l)" d="M14 74H240V416H14Z"/><path class="rule" fill="url(#${id}r)" d="M240 74H466V416H240Z"/>
      <path class="rim" d="M106 424A230 230 0 1 1 374 424Z"/><path class="b" d="${ROUND}"/>
      <g clip-path="url(#${id})">${src ? `<image href="${esc(src)}" width="480" height="480" preserveAspectRatio="xMidYMid slice"/>` : `<g transform="translate(120 110) scale(8)">${bare}</g>`}</g><path class="line" d="${ROUND}"/>
      ${[[30, 90], [450, 90], [30, 400], [450, 400]].map(p => flower(...p)).join('')}</svg>` + ['tl', 'tr', 'bl', 'br'].map(k => `<i class="corner ${k}" aria-hidden="true">${FLOWER}</i>`).join('');
    return h;
  }

  const panes = STORIES.map(s => {
    const b = el('button', { className: 'pane', css: `--c:${s.tint}`, onclick: () => choose(s, b) }, frame(`win-${s.cut}.webp`), el('span', { className: 'plate', textContent: s.pick }));
    b.setAttribute('aria-label', `${s.pick}: ${s.title}`);
    b.addEventListener('pointerenter', () => ready(s), { once: true }); b.addEventListener('focus', () => ready(s), { once: true });
    row.append(b); return b;
  });
  /* the large drawing is fetched as soon as someone looks interested, so that it is there when the window opens */
  const drawings = new Map();
  const ready = s => { if (!drawings.has(s)) { const i = new Image(); i.src = s.art; drawings.set(s, i); } return drawings.get(s); };
  async function choose(s, b) {
    if (b.classList.contains('wait')) return; const i = ready(s);
    if (!i.complete) { b.classList.add('wait'); await Promise.race([i.decode().catch(() => {}), new Promise(r => setTimeout(r, 6000))]); b.classList.remove('wait'); if (mode !== 'cover' || !studio.hidden) return; }
    openStory(s); begin();
  }
  addEventListener('load', () => { if (!navigator.connection?.saveData) setTimeout(() => ready(picked), 1200); });

  let now = null;
  function show(s) {                                   // the three, or one memory by itself
    now = s; const alone = !STORIES.includes(s); box.classList.toggle('alone', alone);
    row.hidden = alone; one.hidden = $('#begin').hidden = !alone;
    panes.forEach((b, i) => b.classList.toggle('on', STORIES[i] === s));
    if (alone) { one.replaceChildren(frame(s.scenes.find(c => c.photo)?.photo)); one.setAttribute('aria-label', `Begin: ${s.title}`); }
  }
  function words() {
    const alone = box.classList.contains('alone');
    $('#coverTitle').textContent = alone ? now.title : WORDS.title; $('#coverText').textContent = alone ? '' : WORDS.text; $('#credit').textContent = alone ? '' : WORDS.credit; $('#begin').textContent = 'Begin with sound';
  }

  const mid = { x: 0, y: 0, r: 1 };                    // the window we go in through: its middle, and how wide it is
  function go(p) {                                     // p: how far we scrolled into the story, 0 to 1. The scene opens inside the window, and the window grows until we are through it
    box.hidden = p >= 1; if (box.hidden) return;
    if (calm) { box.style.opacity = 1 - p; return; }
    if (!p || !box.style.scale || box.style.scale === '1') {
      box.style.scale = 1; const r = (row.hidden ? $('svg', one) : $('.on svg', row) || $('svg', row)).getBoundingClientRect();
      if (r.width) { mid.x = r.x + r.width / 2; mid.y = r.y + r.height * .53; mid.r = r.width * .435; }
      box.style.transformOrigin = `${mid.x}px ${mid.y}px`;
    }
    const far = Math.hypot(Math.max(mid.x, innerWidth - mid.x), Math.max(mid.y, innerHeight - mid.y)) / mid.r * 1.08, hole = mid.r * Math.min(1, Math.max(0, p - .06) / .5);
    box.style.scale = far ** (p * p * (3 - 2 * p));
    box.style.maskImage = box.style.webkitMaskImage = hole ? `radial-gradient(circle at ${mid.x}px ${mid.y}px,transparent ${hole * .9}px,#000 ${hole}px)` : '';
  }
  box.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm) return; box.style.setProperty('--px', e.clientX / innerWidth * 2 - 1); box.style.setProperty('--py', e.clientY / innerHeight * 2 - 1); }, { passive: true });

  /* the opening: a thread is drawn, a circle of paper opens with the name on it, and grows into the page */
  const intro = $('#intro'), over = () => intro.remove();
  if (calm) over(); else { intro.addEventListener('animationend', e => { if (e.target === intro) over(); }); for (const n of ['pointerdown', 'wheel', 'keydown']) addEventListener(n, over, { once: true, passive: true }); }
  return { show, words, go };
})();
