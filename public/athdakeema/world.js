/* The picture: builds the poster, moves the camera over it. */
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'css') e.style.cssText = v;
    else if (k.startsWith('aria') || k === 'lang' || k === 'for') e.setAttribute(k === 'ariaLabel' ? 'aria-label' : k, v);
    else e[k] = v;
  }
  e.append(...kids.filter(k => k != null));
  return e;
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const track = $('#track'), stage = $('#stage'), world = $('#world'), dock = $('#dock');

const W = 1190, OX = 115, OY = 122;            // poster width; where the 960 x 1920 artwork sits inside the frame
let H = 2127, size = W;
const box = (x, y, w, h) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;
const FLOWER = `<svg class="flower" viewBox="0 0 30 30" aria-hidden="true">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="15" cy="7.5" rx="4.2" ry="6.5" transform="rotate(${a} 15 15)" fill="#fffaf0" stroke="#6b3a3c" stroke-width="1"/>`).join('')}<circle cx="15" cy="15" r="3" fill="#e0a437"/></svg>`;

/* ---------- camera ----------
   Scrolling is the journey. Stop 0 is the cover, stops 1 to n are the scenes, stop n + 1 is the whole picture.
   The camera always glides towards the place the scroll points at, unless someone has taken hold of it (free). */
const cam = { x: W / 2, y: H / 2, s: .3 };
let free = false, closer = null, gliding = 0, crisp = 0;
const onCover = () => mode === 'cover';
const stops = () => story.scenes.length + 1, seg = () => Math.round(innerHeight * 1.3), pos = () => Math.min(stops(), Math.max(0, track.scrollTop / seg()));
function room(cover = onCover()) {              // the part of the screen that words and buttons leave free
  const w = innerWidth, h = innerHeight;
  if (cover) {
    if (w <= 800) { const top = h - Math.min(h * (h > 800 ? .62 : .76), $('#cover').scrollHeight || h * .55); return { x: 8, y: 8, w: w - 16, h: top - 16 }; }
    return { x: w * .47, y: 14, w: w * .5, h: h - 28 };
  }
  return { x: 0, y: 62, w, h: h - 62 - 54 };
}
const goal = (rect, r) => ({ x: rect[0] + rect[2] / 2, y: rect[1] + rect[3] / 2, s: Math.min(r.w / rect[2], r.h / rect[3]) });
function held(c, r) {                           // never show empty ground if the picture can cover it
  const s = c.s, half = innerWidth / 2 / s, up = (r.y + r.h / 2) / s, down = r.h / 2 / s;
  return { s, x: size * s > innerWidth ? Math.min(size - half, Math.max(half, c.x)) : size / 2, y: H * s > r.y + r.h ? Math.min(H - down, Math.max(up, c.y)) : H / 2 };
}
/* Inside a scene the drawing always fills the screen, so its frame is never cut in half. A little is kept back at the edges for the depth to use. */
let tilt = 0;                                   // -1 to 1: where we look in a scene that is taller than the screen
const ground = () => story.art ? [OX, OY, 960, 1920] : [20, 20, W - 40, H - 40];
const limits = () => { const t = story.top || 16; return story.art ? [OX + 14, OY + t, 932, 1920 - t - 14] : [44, 44, W - 88, H - 88]; };
const fill = () => { const [, , w, h] = limits(); return Math.max(innerWidth / w, innerHeight / h); };
function inside(c) {
  const [x, y, w, h] = limits(), a = innerWidth / 2 / c.s, b = innerHeight / 2 / c.s, mid = (v, lo, hi) => lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v));
  return { s: c.s, x: mid(c.x, x + a, x + w - a), y: mid(c.y, y + b, y + h - b) };
}
/* Looking around: the camera pans towards the pointer. The drawing moves as one solid sheet and is never bent.
   Each stop comes a little closer than it has to, so that there is always some picture left to pan to. mx, my is how far. */
const pan = { x: 0, y: 0 }, mouse = matchMedia('(hover:hover)').matches;
function roomy(c) {
  const s = c.s * (calm || !mouse ? 1 : 1.08), [x, y, w, h] = limits(), a = innerWidth / 2 / s, b = innerHeight / 2 / s;
  const mx = Math.min(innerWidth * (mouse ? .065 : .02) / s, Math.max(0, w / 2 - a)), my = Math.min(innerHeight * (mouse ? .06 : .02) / s, Math.max(0, h / 2 - b));
  const mid = (v, lo, hi) => lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v));
  return { s, x: mid(c.x, x + a + mx, x + w - a - mx), y: mid(c.y, y + b + my, y + h - b - my), mx, my };
}
/* what the camera sees at one stop: the point of the picture in the middle of the screen, and the scale */
function sight(k) {
  const r = room(k === 0), all = k === 0 || k === stops();
  if (!all) {
    const f = k - 1 === at && closer || story.rects[k - 1], s = Math.max(fill(), goal(f, r).s), more = Math.max(0, f[3] - r.h / s) / 2;
    return roomy({ s, x: f[0] + f[2] / 2 + (innerWidth / 2 - r.x - r.w / 2) / s, y: f[1] + f[3] / 2 + more * (k - 1 === at ? tilt : -1) + (innerHeight / 2 - r.y - r.h / 2) / s });
  }
  let c = goal(wholeRect(), r); if (k) c = held(c, r);
  return { s: c.s, x: c.x + (innerWidth / 2 - r.x - r.w / 2) / c.s, y: c.y + (innerHeight / 2 - r.y - r.h / 2) / c.s, mx: 16 / c.s, my: 12 / c.s };
}
function wanted() { const c = course(); return calm ? c : { s: c.s, x: c.x + pan.x * c.mx, y: c.y + pan.y * c.my }; }
function course() {                             // where the scroll alone puts the camera
  const p = pos(), k = Math.min(stops() - 1, Math.floor(p)), t = p - k, a = sight(k); if (!t) return a;
  const b = sight(k + 1), e = t * t * (3 - 2 * t), dip = 1 - .14 * Math.sin(Math.PI * e) * (k ? Math.min(1, Math.hypot(b.x - a.x, b.y - a.y) / 500) : 0);
  const c = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, s: a.s * (b.s / a.s) ** e * dip, mx: a.mx + (b.mx - a.mx) * e, my: a.my + (b.my - a.my) * e };
  return k && k + 1 < stops() ? { ...c, ...inside({ ...c, s: Math.max(c.s, fill()) }) } : c;
}
const PAPER = 384, sheetAt = { x: 0, y: 0, cx: null, cy: 0 };
function paper() {                               // the grain moves as far as the middle of the picture moved, and starts again after one sheet
  if (sheetAt.cx !== null) { sheetAt.x = (sheetAt.x - (cam.x - sheetAt.cx) * cam.s) % PAPER; sheetAt.y = (sheetAt.y - (cam.y - sheetAt.cy) * cam.s) % PAPER; }
  sheetAt.cx = cam.x; sheetAt.cy = cam.y; const d = devicePixelRatio || 1;
  $('#grain').style.transform = `translate(${Math.round(sheetAt.x * d) / d}px,${Math.round(sheetAt.y * d) / d}px)`;
}
function place() {
  if (free) Object.assign(cam, cam.s >= fill() ? inside(cam) : { x: Math.min(W, Math.max(0, cam.x)), y: Math.min(H, Math.max(0, cam.y)) });
  if (poster) {                                 // the frame is a window: it opens past us as we go in, and is gone once the drawing fills the screen
    const [x, y, w, h] = ground(), l = innerWidth / 2 + (x - cam.x) * cam.s, t = innerHeight / 2 + (y - cam.y) * cam.s;
    const rim = Math.min(1, Math.max(0, l, t, innerWidth - l - w * cam.s, innerHeight - t - h * cam.s) / (60 * cam.s)); poster.style.setProperty('--rim', rim.toFixed(3));
  }
  world.style.transform = `translate(${innerWidth / 2 - cam.x * cam.s}px,${innerHeight / 2 - cam.y * cam.s}px) scale(${cam.s})`;
  world.style.setProperty('--pin', 1 / cam.s); paper(); steer();
}
const toArt = (x, y) => [cam.x + (x - innerWidth / 2) / cam.s, cam.y + (y - innerHeight / 2) / cam.s];
function glide(now) {                           // now: go there without travelling
  if (free || !story) return;
  if (now || calm) { cancelAnimationFrame(gliding); gliding = 0; Object.assign(cam, wanted()); return place(); }
  if (gliding) return;
  let last = performance.now();
  const step = t => {
    if (free) { gliding = 0; return; }
    const w = wanted(), f = 1 - Math.exp(-Math.min(60, t - last) / 110); last = t;
    cam.x += (w.x - cam.x) * f; cam.y += (w.y - cam.y) * f; cam.s *= (w.s / cam.s) ** f;
    const near = Math.hypot(w.x - cam.x, w.y - cam.y) * cam.s < .4 && Math.abs(w.s / cam.s - 1) < .0008;
    // moving, the picture is one ready-made sheet; when its size has settled it is drawn afresh once, so that it is sharp
    const settled = Math.abs(w.s / cam.s - 1) < .0008, fresh = settled && Math.abs(crisp / w.s - 1) > .0005;
    if (settled) cam.s = w.s; world.classList.toggle('moving', !fresh); if (fresh) crisp = w.s;
    if (near && !fresh) { Object.assign(cam, w); gliding = 0; } else gliding = requestAnimationFrame(step);
    place();
  };
  gliding = requestAnimationFrame(step);
}
const lay = () => { track.style.setProperty('--long', stops() * seg() + 'px'); };
stage.addEventListener('scroll', () => { stage.scrollTop = stage.scrollLeft = 0; });   // focus must never shift the picture

/* The next part of the story calls from its own place in the picture, or from the edge of the screen nearest to it. */
let beckoning = null, toward = null;
function beckon(n) {
  beckoning?.remove(); beckoning = toward = null; if (!n) return;
  toward = n.at; beckoning = el('button', { className: 'pin beckon', ariaLabel: n.label, css: `--c:${n.colour}`, onclick: n.go });
  beckoning.innerHTML = `<b></b><i>${n.inner}</i>`; stage.append(beckoning); steer();
}
function steer() {
  if (!beckoning) return;
  const r = room(), x = innerWidth / 2 + (toward[0] - cam.x) * cam.s, y = innerHeight / 2 + (toward[1] - cam.y) * cam.s;
  const a = Math.min(innerWidth - 46, Math.max(46, x)), b = Math.min(r.y + r.h - 26, Math.max(r.y + 40, y));
  beckoning.style.left = a + 'px'; beckoning.style.top = b + 'px';
  beckoning.classList.toggle('off', Math.hypot(x - a, y - b) > 4); beckoning.style.setProperty('--turn', Math.atan2(y - b, x - a) + 'rad');
}
const wholeRect = () => [0, 0, W, H];

{ // drag with a mouse, pinch with fingers, ctrl or command with the wheel
  const down = new Map(); let gap = 0, tap = null;
  const take = () => { free = true; stage.classList.add('free'); cancelAnimationFrame(gliding); gliding = 0; world.classList.remove('moving'); };
  const zoom = (k, x, y) => {
    take(); const least = goal(wholeRect(), room(false)).s, [px, py] = toArt(x, y), s = Math.min(4, Math.max(least * .9, cam.s * k)), f = 1 - cam.s / s;
    cam.x += (px - cam.x) * f; cam.y += (py - cam.y) * f; cam.s = s; place();
  };
  stage.addEventListener('pointerdown', e => {
    if (onCover() || e.target.closest('button')) return;
    down.set(e.pointerId, e); stage.setPointerCapture(e.pointerId); stage.classList.add('held'); gap = 0;
    tap = down.size === 1 ? [e.clientX, e.clientY] : null;
  });
  stage.addEventListener('pointermove', e => {
    const was = down.get(e.pointerId); if (!was) return;
    if (tap && Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) < 8) return;
    tap = null; down.set(e.pointerId, e);
    if (down.size === 1) { if (e.pointerType === 'touch' && !free) return; take(); cam.x -= (e.clientX - was.clientX) / cam.s; cam.y -= (e.clientY - was.clientY) / cam.s; place(); }
    else { const [a, b] = [...down.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (gap) zoom(d / gap, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); gap = d; }
  });
  const up = e => { down.delete(e.pointerId); gap = 0; if (!down.size) stage.classList.remove('held');
    if (tap && e.type === 'pointerup') tapped(...toArt(e.clientX, e.clientY)); tap = null; };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); if (!onCover()) zoom(Math.exp(-e.deltaY * .008), e.clientX, e.clientY); }, { passive: false });
}

/* ---------- posters ---------- */
function lettering(title, foot) {
  const px = Math.min(56, 555 / (Math.max(6, title.length) * .45));
  return `<svg class="frame" style="${box(0, 0, W, H)}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
   <path id="arc" d="M300 160Q595 58 890 160" fill="none"/>
   <text font-family="Abhaya Libre,Georgia,serif" font-weight="800" font-size="${px}" fill="#4a2430" text-anchor="middle"><textPath href="#arc" startOffset="50%">${esc(title)}</textPath></text>
   <text x="595" y="${H - 49}" font-family="Abhaya Libre,Georgia,serif" font-weight="700" font-size="${Math.min(27, 270 / (Math.max(6, foot.length) * .5))}" fill="#4a2430" text-anchor="middle">${esc(foot)}</text></svg>`;
}
const pinAt = (x, y, label, inner, colour, click) => {
  const b = el('button', { className: 'pin', css: `position:absolute;left:${x}px;top:${y}px;--c:${colour}`, ariaLabel: label, onclick: click });
  b.innerHTML = `<i>${inner}</i>`; return b;
};
/* a thing in the drawing itself: x, y is its middle */
const spotAt = (x, y, w, h, label, click) => el('button', { className: 'spot', css: box(x - w / 2, y - h / 2, w, h), ariaLabel: label, onclick: click });

/* what moves in each illustration */
const EXTRAS = {
  kitchen(p) {
    p.append(el('div', { className: 'whole', css: box(OX + 245, OY + 934, 105, 255) + 'background:url(press-whole.webp) 0 0/100% 100%;opacity:0' }));
    for (let i = 0; i < 7; i++) p.append(el('i', { className: 'puff', css: `left:${OX + 470 + (i * 53) % 190}px;top:${OY + 1090 + (i % 3) * 60}px;animation-delay:${-i}s` }));
    for (let i = 0; i < 7; i++) p.append(el('i', { className: 'ember', css: `left:${OX + 520 + (i * 37) % 130}px;top:${OY + 1500}px;animation-delay:${-i * .37}s` }));
  },
  grove(p) {                                     // the tapper on the ropes belongs to scene 4: his hands on one rope, his feet on the other
    p.append(el('img', { className: 'walker', src: 'toddy-walker.webp', alt: '', css: box(OX + WALK.from, OY + 218, 142, 181) }));
    for (let i = 0; i < 3; i++) p.append(el('i', { className: 'drop', css: `left:${OX + 299}px;top:${OY + 280}px;animation-delay:${-i * .6}s` }));
    for (let i = 0; i < 9; i++) p.append(el('i', { className: 'fizz', css: `left:${OX + 640 + (i * 47) % 150}px;top:${OY + 1293 + (i % 3) * 10}px;animation-delay:${-i * .23}s` }));
  },
};
EXTRAS.hearth = p => {
  for (let i = 0; i < 9; i++) p.append(el('i', { className: 'puff', css: `left:${OX + [655, 690, 150, 175, 250][i % 5] + (i * 31) % 40}px;top:${OY + [760, 740, 1610, 1590, 1040][i % 5]}px;animation-delay:${-i * .8}s` }));
  for (let i = 0; i < 7; i++) p.append(el('i', { className: 'ember', css: `left:${OX + 660 + (i * 37) % 90}px;top:${OY + 990}px;animation-delay:${-i * .37}s` }));
};
const WALK = { from: 345, to: 700, scene: 3 };

function buildIllustrated(story) {
  H = 2127;
  const p = el('div', { className: 'poster', css: box(0, 0, W, H) });
  const art = (cls, src) => el('div', { className: cls, css: box(OX, OY, 960, 1920) + `background-image:url(${src});background-size:960px 1920px` });
  p.append(art('untold', story.untold));
  story.scenes.forEach(c => {
    const [x, y, w, h] = c.show;
    // the wide soft edge of each patch may run past the artwork, so clip it there
    const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(960, x + w), y1 = Math.min(1920, y + h);
    const mask = `radial-gradient(${w / 2}px ${h / 2}px at ${x + w / 2 - x0}px ${y + h / 2 - y0}px,#000 66%,transparent)`;
    p.append(el('div', { className: 'part', css: box(OX + x0, OY + y0, x1 - x0, y1 - y0) + `background:url(${story.art}) ${-x0}px ${-y0}px/960px 1920px no-repeat;-webkit-mask-image:${mask};mask-image:${mask}` }));
  });
  p.append(art('told', story.art));
  EXTRAS[story.extras](p);
  const f = el('img', { className: 'frame', src: 'frame.webp', alt: '', css: box(0, 0, W, H) });
  p.append(f); p.insertAdjacentHTML('beforeend', lettering(story.title, story.place));
  story.spots ??= story.marks; story.marks = story.spots.map(([x, y]) => [OX + x, OY + y]);
  story.rects = story.scenes.map(c => [OX + c.cam[0], OY + c.cam[1], c.cam[2], c.cam[3]]);
  return p;
}

const BAND = 540;
function buildOwn(story) {                       // a contributed memory: one band per moment, joined by a ribbon of steam
  const n = story.scenes.length; H = 190 + n * BAND + 150;
  const p = el('div', { className: 'poster', css: box(0, 0, W, H) });
  const mid = i => 190 + i * BAND + BAND / 2, side = i => i % 2 ? 1 : -1;
  let bands = '', way = `M${W / 2} 60`;
  story.scenes.forEach((c, i) => {
    const y = 190 + i * BAND, col = LAYERS[c.layer].colour;
    bands += `<path d="M0 ${i ? y : 0}q300 ${-70 * side(i)} 595 0t595 0V${H}H0z" fill="color-mix(in srgb,${col} ${i % 2 ? 26 : 34}%,#fbf0dd)" stroke="#6b3a3c" stroke-width="2"/>`;
    way += `C${W / 2 + side(i) * 330} ${mid(i) - 130} ${W / 2 + side(i) * 330} ${mid(i) + 130} ${W / 2} ${mid(i) + BAND / 2}`;
  });
  way += `S${W / 2} ${H - 90} ${W / 2} ${H}`;
  p.insertAdjacentHTML('beforeend', `<svg style="${box(0, 0, W, H)}clip-path:inset(12px round 60px)" viewBox="0 0 ${W} ${H}" aria-hidden="true">${bands}<path d="${way}" fill="none" stroke="#6b3a3c" stroke-width="50"/><path d="${way}" fill="none" stroke="#fffaf0" stroke-width="46"/><path d="${way}" fill="none" stroke="#c9a08c" stroke-width="2"/></svg>`);
  story.rects = []; story.marks = [];
  story.scenes.forEach((c, i) => {
    const y = 190 + i * BAND + 45, left = i % 2 ? 640 : 160, tx = i % 2 ? 170 : 620, col = LAYERS[c.layer].colour;
    let bg = `background-image:url(${c.photo})`;
    if (!c.photo) { const [ax, ay, aw, ah] = SAMPLE.scenes.find(s => s.layer === c.layer).cam, k = Math.max(390 / aw, 450 / ah); bg = `background:url(art.webp) ${-(ax + aw / 2) * k + 195}px ${-(ay + ah / 2) * k + 225}px/${960 * k}px auto`; }
    p.append(el('div', { className: 'arch', css: box(left, y, 390, 450) + `--c:${col};${bg}` }));
    const words = c.text.length > 120 ? c.text.slice(0, 117).replace(/\s+\S*$/, '') + '…' : c.text;
    const q = el('div', { className: 'quote', css: box(tx, y + 40, 390, 370) + `--c:${col}` });
    q.innerHTML = icon(c.layer) + `<span>${esc(words)}</span>`; p.append(q);
    story.rects.push([130, y - 30, 930, 510]); story.marks.push([left + 195, y + 225]);
  });
  p.append(el('div', { className: 'frame', css: box(0, 0, W, H) + 'border-style:solid;border-width:260px 137px;border-image:url(frame.webp) 250 118 / 260px 137px stretch round' }));
  p.insertAdjacentHTML('beforeend', lettering(story.title, story.place));
  return p;
}

let story, poster;
function show(next) {
  story = next; story.scenes.forEach((c, i) => c.i = i);
  poster = story.art ? buildIllustrated(story) : buildOwn(story);
  world.style.cssText = `width:${W}px;height:${H}px`;
  world.replaceChildren(poster); lay();
}
/* how much of the picture has colour: 'all', or a list of scene numbers */
function light(which) {
  const on = i => which === 'all' || which.includes(i);
  poster.querySelectorAll('.part').forEach((e, i) => e.classList.toggle('on', on(i)));
  poster.querySelectorAll('.arch').forEach((e, i) => e.classList.toggle('on', on(i)));
  poster.querySelectorAll('.quote').forEach((e, i) => e.classList.toggle('on', on(i)));
  $('.walker', poster)?.classList.toggle('on', on(WALK.scene));
  const told = $('.told', poster); if (told) told.style.opacity = which === 'all' ? 1 : 0;
}
const clearPins = () => poster.querySelectorAll('.pin,.spot,.work,.close').forEach(e => e.remove());

for (let i = 0; i < 9; i++) $('#petals').append(el('i', { css: `left:${(i * 137) % 100}%;animation-duration:${13 + (i * 5) % 11}s;animation-delay:${-i * 2.3}s` }));
