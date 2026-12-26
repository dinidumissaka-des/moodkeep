/* The words: one short sentence at a time, on a torn piece of paper that finds a free place on the picture. */
document.fonts?.load('17px "Happy Monkey"').catch(() => {});      // ready before the first note, so that no note changes size
const say = $('#say'), slip = $('#slip'), part = $('#part');
const spotOn = { x: 0, y: 0, set: false };
function tear() {                                     // a new torn edge for every note
  const w = slip.offsetWidth, h = slip.offsetHeight, p = [], r = n => Math.random() * n;
  const side = (n, f) => { for (let i = 0; i < n; i++) p.push(f((i + r(.6)) / n)); };
  const across = Math.round(w / 15), down = Math.round(h / 15);
  side(across, t => [t * w, r(4.5)]); side(down, t => [w - r(4.5), t * h]); side(across, t => [w - t * w, h - r(6)]); side(down, t => [r(4.5), h - t * h]);
  $('#paper').style.clipPath = `polygon(${p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join()})`;
}
/* Every place on the screen gets a price: covering faces and things to touch is dear, and so is being far from the scene.
   A new sentence likes a new place. An answer to a touch likes to stay where the last note was. */
/* where something will happen in a scene, besides its buttons */
const around = (list, a, b) => list.map(([x, y]) => [x - a, y - b, a * 2, b * 2]);
const handsOn = c => [...(c?.carry ? [...around(c.carry.to, ...c.carry.r), ...around([c.carry.from], 80, 40)] : []), ...(c?.hold ? [c.hold.area] : []), ...(c?.road ? around([...c.road.out, ...c.road.home], 34, 34) : [])];
function perch(stay) {
  if (!say.firstChild || !poster) return;
  const w = slip.offsetWidth, h = slip.offsetHeight, c = mode === 'tell' || mode === 'touch' ? story.scenes[at] : null, v = sight(here);
  const flat = (x, y, a, b) => { const l = innerWidth / 2 + (x - v.x) * v.s, t = innerHeight / 2 + (y - v.y) * v.s; return [l, t, l + a * v.s, t + b * v.s]; }, shut = [];
  for (const b of poster.querySelectorAll('.spot,.close')) shut.push([flat(b.offsetLeft, b.offsetTop, b.offsetWidth, b.offsetHeight), 9]);
  for (const b of poster.querySelectorAll('.quote')) shut.push([flat(b.offsetLeft, b.offsetTop, b.offsetWidth, b.offsetHeight), 6]);
  for (const b of poster.querySelectorAll('.pin')) { const [x, y] = flat(parseFloat(b.style.left), parseFloat(b.style.top), 0, 0); shut.push([[x - 24, y - 24, x + 24, y + 24], 20]); }
  if (mode !== 'touch') for (const p of c?.pins || []) shut.push([p.w ? flat(OX + p.x - p.w / 2, OY + p.y - p.h / 2, p.w, p.h) : flat(OX + p.x - 40, OY + p.y - 40, 80, 80), 4]);
  for (const [x, y, a, b] of handsOn(c)) shut.push([flat(OX + x, OY + y, a, b), 9]);
  for (const [x, y, a, b] of c?.keep || []) shut.push([flat(OX + x, OY + y, a, b), 7]);
  if (beckoning) { const r = room(), x = Math.min(innerWidth - 46, Math.max(46, innerWidth / 2 + (toward[0] - v.x) * v.s)), y = Math.min(r.y + r.h - 26, Math.max(r.y + 40, innerHeight / 2 + (toward[1] - v.y) * v.s)); shut.push([[x - 34, y - 34, x + 34, y + 34], 25]); }
  const f = c ? (closer || story.rects[at]) : wholeRect(), [fx0, fy0, fx1, fy1] = flat(...f), cx = (fx0 + fx1) / 2, cy = (fy0 + fy1) / 2, far = Math.hypot(innerWidth, innerHeight);
  const left = 14, top = 68, wide = Math.max(1, innerWidth - 28 - w), tall = Math.max(1, innerHeight - 68 - 56 - h); let best = null;
  for (let i = 0; i <= 12; i++) for (let j = 0; j <= 14; j++) {
    const x = left + wide * i / 12, y = top + tall * j / 14; let cost = Math.hypot(x + w / 2 - cx, y + h / 2 - cy) / far * 1.6;
    for (const [[a, b, d, e], k] of shut) { const o = Math.max(0, Math.min(x + w, d) - Math.max(x, a)) * Math.max(0, Math.min(y + h, e) - Math.max(y, b)); if (o) cost += k * o / Math.min(w * h, Math.max(1, (d - a) * (e - b))) + .15; }
    if (spotOn.set) { const d = Math.hypot(x - spotOn.x, y - spotOn.y) / far; cost += stay ? d * 1.5 : Math.max(0, .3 - d) * 1.3; }
    if (!best || cost < best[0]) best = [cost, x, y];
  }
  Object.assign(spotOn, { x: best[1], y: best[2], set: true });
  slip.style.translate = `${Math.round(best[1])}px ${Math.round(best[2])}px`;
}
function paperNote(line, stay) {
  say.replaceChildren(line); tear(); perch(stay);
  slip.style.rotate = (calm ? 0 : Math.random() * 2.6 - 1.3) + 'deg';
  if (!calm) slip.animate([{ opacity: 0, scale: .94, transform: 'translateY(10px)' }, { opacity: 1, scale: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' });
}
function title(text, layer) { part.innerHTML = text ? (layer ? icon(layer) : '') + `<span>${esc(text)}</span>` : ''; if (layer) part.style.setProperty('--c', LAYERS[layer].colour); }
const speak = text => paperNote(el('div', {}, el('span', { className: 'on', textContent: text })), mode === 'touch' && !!say.firstChild);

/* Spoken words: a line ends with its sentence, or at a comma when the sentence is long. */
function caption(words) {
  const lines = [[]], long = l => l.map(x => x[0]).join(' ').length;
  words.forEach((w, i) => {
    const l = lines.at(-1); l.push(w); if (i === words.length - 1) return;
    let rest = 0; for (let k = i + 1; k < words.length; k++) { rest++; if (/[.?!”]$/.test(words[k][0])) break; }
    if (/[.?!”]$/.test(w[0]) ? long(l) > 22 : long(l) > 44 && rest > 2 && /[,:—]$/.test(w[0]) || long(l) > 88 && rest > 3) lines.push([]);
  });
  let showing = -1;
  return t => {
    const k = lines.findIndex((l, i) => i === lines.length - 1 || t < lines[i + 1][0][1]);
    if (k < 0) return;
    if (k !== showing) { showing = k; const line = el('div'); lines[k].forEach(w => line.append(el('span', { textContent: w[0] }), ' ')); paperNote(line); }
    say.querySelectorAll('span').forEach((s, i) => s.classList.toggle('on', lines[k][i][1] <= t + .05));
  };
}

/* The round pointer, for a mouse only. It names the thing it is over. */
{
  const ring = $('#ring'), name = $('span', ring);
  addEventListener('pointermove', e => {
    const inside = e.pointerType === 'mouse' && e.target.closest?.('#stage') && !e.target.closest('#cover,#bar') && !onCover();
    ring.classList.toggle('show', !!inside); document.body.classList.toggle('ringed', !!inside); if (!inside) return;
    ring.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    const t = e.target.closest('.spot,.pin'), text = t ? t.getAttribute('aria-label') : '';
    ring.classList.toggle('over', !!t); ring.classList.toggle('held', !!e.buttons); if (text && name.textContent !== text) name.textContent = text;
    if (t) name.style.marginLeft = Math.max(0, name.offsetWidth / 2 + 10 - e.clientX) - Math.max(0, e.clientX + name.offsetWidth / 2 + 10 - innerWidth) + 'px';
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => ring.classList.remove('show'));
}
addEventListener('resize', () => setTimeout(() => { if (say.firstChild) { tear(); perch(true); } }, 60));
