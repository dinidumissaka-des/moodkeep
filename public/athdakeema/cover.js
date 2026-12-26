/* The landing page: the stories are printed on three handloom cloths, all the same size, hanging on one rope.
   Touching a cloth goes straight into its story. A memory somebody made or shared hangs there alone, with its own title and button. */
const Front = (() => {
  const box = $('#cover'), row = $('#picks'), one = $('#window');
  const WORDS = { title: $('#coverTitle').textContent, text: $('#coverText').textContent, credit: $('#credit').textContent };
  const EDGE = 'M12 18C60 22 110 14 150 18S240 22 288 18C291 120 285 230 290 330S287 410 290 438C250 446 210 432 150 439S50 446 10 437C13 400 9 330 11 250S8 110 12 18Z';
  const bare = FLOWER.replace(/<\/?svg[^>]*>/g, '');
  let made = 0;
  function cloth(src) {                                // one length of cloth: hem, picture, woven border, fringe, two pegs
    const id = 'cloth' + made++, band = (y, h, c) => `<rect x="0" y="${y}" width="300" height="${h}" fill="${c}"/>`;
    const fringe = Array.from({ length: 41 }, (_, i) => { const x = 11 + i * 6.95, y = 438 + Math.sin(i * .42) * 2.4; return `M${x.toFixed(1)} ${y.toFixed(1)}q${i % 2 ? 1.6 : -1.6} 11 ${i % 3 - 1} ${21 + i * 7 % 5}`; }).join('');
    const weave = Array.from({ length: 15 }, (_, i) => `M${i * 20 + 2} 420l8 -7 8 7 -8 7z`).join('');
    return `<svg viewBox="0 0 300 470" aria-hidden="true"><defs><clipPath id="${id}"><path d="${EDGE}"/></clipPath>
      <linearGradient id="${id}f">${[[0, .2], [.07, 0], [.2, .1], [.29, 0], [.46, .07], [.55, 0], [.71, .11], [.8, 0], [.94, .05], [1, .22]].map(([o, a]) => `<stop offset="${o}" stop-color="#3a1f1a" stop-opacity="${a}"/>`).join('')}</linearGradient></defs>
      <path class="cast" d="${EDGE}"/><path class="fringe" d="${fringe}"/>
      <g clip-path="url(#${id})"><rect width="300" height="470" fill="#fbf0dd"/>
        ${src ? `<image href="${esc(src)}" x="6" y="46" width="288" height="357" preserveAspectRatio="xMidYMid slice"/>` : `<rect class="dye" x="0" y="46" width="300" height="357"/><g transform="translate(82 158) scale(4.5)">${bare}</g>`}
        <g class="dye">${`<rect y="10" width="300" height="24"/><rect y="404" width="300" height="60"/>`}</g>
        ${band(36, 3, '#e0a437') + band(41, 5, '#c9603f') + band(398, 6, '#c9603f') + band(406, 2.5, '#e0a437') + band(431, 2.5, '#e0a437')}<path d="${weave}" fill="#fbf0dd"/>
        <rect width="300" height="470" fill="url(#${id}f)"/></g>
      <path d="${EDGE}" fill="none" stroke="#4a2430" stroke-width="1.3"/>
      ${[44, 256].map(x => `<path d="M${x - 6} -4h12l-1.5 36h-9z" fill="#c58b52" stroke="#4a2430" stroke-width="1.3"/><path d="M${x - 6} 9h12M${x} 12v19" stroke="#4a2430" stroke-width="1.3"/>`).join('')}</svg>`;
  }
  const hang = src => { const h = el('span', { className: 'hang' }); h.innerHTML = cloth(src); return h; };

  const cloths = STORIES.map((s, i) => {
    const b = el('button', { className: 'cloth', css: `--c:${s.tint};--i:${i}`, onclick: () => choose(s, b) }, hang(`cloth-${s.cut}.webp`), el('span', { className: 'about' }, el('b', { textContent: s.title }), el('span', { textContent: `${s.where}, ${s.long}` })));
    b.addEventListener('pointerenter', () => ready(s), { once: true }); b.addEventListener('focus', () => ready(s), { once: true });
    row.append(b); return b;
  });
  /* the large drawing is fetched as soon as someone looks interested, so that it is there when the cloth opens */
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
    cloths.forEach((b, i) => b.classList.toggle('on', STORIES[i] === s));
    if (alone) { one.replaceChildren(hang(s.scenes.find(c => c.photo)?.photo)); one.setAttribute('aria-label', `Begin: ${s.title}`); }
  }
  function words() {
    const alone = box.classList.contains('alone');
    $('#coverTitle').textContent = alone ? now.title : WORDS.title; $('#coverText').textContent = alone ? '' : WORDS.text; $('#credit').textContent = alone ? '' : WORDS.credit; $('#begin').textContent = 'Begin with sound';
  }

  const mid = { x: 0, y: 0, r: 1 };                    // the cloth we go in through: its middle, and half its width
  function go(p) {                                     // p: how far we scrolled into the story, 0 to 1. The scene opens in the cloth, and grows until we are in it
    box.hidden = p >= 1; if (box.hidden) return;
    if (calm) { box.style.opacity = 1 - p; return; }
    if (!p || !box.style.scale || box.style.scale === '1') {
      box.style.scale = 1; const r = ($('.on image', row) || $('svg', one) || box).getBoundingClientRect();
      const at = row.hidden ? $('svg', one)?.getBoundingClientRect() || r : r; if (at.width) { mid.x = at.x + at.width / 2; mid.y = at.y + at.height * .5; mid.r = at.width * .47; }
      box.style.transformOrigin = `${mid.x}px ${mid.y}px`;
    }
    const far = Math.hypot(Math.max(mid.x, innerWidth - mid.x), Math.max(mid.y, innerHeight - mid.y)) / mid.r * 1.08, hole = mid.r * Math.min(1, Math.max(0, p - .06) / .5);
    box.style.scale = far ** (p * p * (3 - 2 * p));
    box.style.maskImage = box.style.webkitMaskImage = hole ? `radial-gradient(circle at ${mid.x}px ${mid.y}px,transparent ${hole * .82}px,#000 ${hole}px)` : '';
  }
  if (!calm) { box.classList.add('fresh'); setTimeout(() => box.classList.remove('fresh'), 2600); }     // the first time, the rope is drawn and the cloths unroll
  return { show, words, go };
})();
