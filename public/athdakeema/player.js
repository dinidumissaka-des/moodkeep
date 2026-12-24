/* The telling: sound, captions, and what each scene lets you do. */
const say = $('#say');
const voice = new Audio(), hum = new Audio('ambience.mp3');
hum.loop = true; hum.volume = .35; voice.preload = 'auto';
/* Load the whole recording first, so that jumping between scenes works on any server. */
fetch(SAMPLE.audio).then(r => r.ok ? r.blob() : Promise.reject()).then(b => URL.createObjectURL(b)).catch(() => SAMPLE.audio)
  .then(u => { SAMPLE.audio = u; if (!voice.dataset.src) voice.src = voice.dataset.src = u; });
let mode = 'cover', at = 0, guided = false, seen = new Set(), run = null, muted = false;

/* ---------- clock: follows the recording, or counts by itself when there is none ---------- */
function play(from, to, onTime, onEnd) {
  stop();
  const me = run = { from, to, done: false, t: from, paused: false, silent: !story.audio, last: performance.now() };
  const tick = () => {
    if (run !== me || me.done) return;
    const now = performance.now();
    if (me.silent) { if (!me.paused) me.t += (now - me.last) / 1000; } else if (!voice.seeking && voice.currentTime >= from - .3) me.t = voice.currentTime;
    if (me.t !== me.seen || me.paused) { me.seen = me.t; me.moved = now; }
    else if (!me.silent && now - me.moved > 5000) me.silent = true;    // the sound is stuck: carry on with captions
    me.last = now; onTime(me.t);
    if (me.t >= to || (!me.silent && voice.ended)) { me.done = true; voice.pause(); clearInterval(me.timer); onEnd && onEnd(); }
  };
  me.tick = tick; me.timer = setInterval(tick, 40);
  if (!me.silent) {
    const start = () => { if (run !== me) return; voice.currentTime = from; if (!me.paused) voice.play().catch(e => { if (run === me && e.name !== 'AbortError') { me.silent = true; me.last = performance.now(); } }); };
    voice.readyState ? start() : (voice.addEventListener('loadedmetadata', start, { once: true }), voice.addEventListener('error', () => { me.silent = true; me.last = performance.now(); }, { once: true }));
  }
  return me;
}
function stop() { if (run) { clearInterval(run.timer); run.done = true; } run = null; voice.pause(); }
function crackSound() {
  if (muted) return;
  try {
    const a = new AudioContext(), n = a.sampleRate * .35, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (Math.exp(-i / 900) + (i > n * .25 ? .7 * Math.exp(-(i - n * .25) / 1600) : 0));
    const s = a.createBufferSource(), f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = .8;
    s.buffer = b; s.connect(f).connect(a.destination); s.start(); s.onended = () => a.close();
  } catch { /* no sound available */ }
}

/* ---------- captions ---------- */
function caption(words) {
  const lines = [[]];
  words.forEach(w => { const l = lines.at(-1); l.push(w); if (/[.?!”]$/.test(w[0]) && l.map(x => x[0]).join(' ').length > 38 || l.length > 18) lines.push([]); });
  if (!lines.at(-1).length) lines.pop();
  if (lines.length > 1 && lines.at(-1).length < 4) { const tail = lines.pop(); lines.at(-1).push(...tail); }
  let showing = -1;
  return t => {
    let k = lines.findIndex((l, i) => i === lines.length - 1 || t < lines[i + 1][0][1]);
    if (k < 0) return;
    if (k !== showing) { showing = k; const line = el('div'); lines[k].forEach(w => line.append(el('span', { textContent: w[0] }), ' ')); say.replaceChildren(line); }
    say.querySelectorAll('span').forEach((s, i) => s.classList.toggle('on', lines[k][i][1] <= t + .05));
  };
}
const speak = text => say.replaceChildren(el('div', {}, el('span', { className: 'on', textContent: text })));

/* ---------- moving through the story: the picture is the only control ---------- */
const bar = (id, text) => { const b = $('#' + id); b.hidden = !text; if (text) b.textContent = text; };
function enter() {
  $('#cover').hidden = true; dock.hidden = $('#bar').hidden = false;
  if (story.audio && voice.dataset.src !== story.audio) { voice.src = voice.dataset.src = story.audio; }
  if (!muted) hum.play().catch(() => {});
}
function tidy() { stop(); clearPins(); beckon(null); $('#whole').hidden = false; bar('pause'); bar('more'); }
const cracked = yes => { const w = $('.whole', poster); if (w) w.style.opacity = yes ? 0 : 1; };

function begin() {
  guided = true; seen = new Set(); enter(); light([]); cracked(false); mist(true);
  tell(0, true);
}
function tell(i, inOrder) {
  tidy(); mode = 'tell'; at = i; guided = inOrder;
  const c = story.scenes[i];
  seen.add(i); if (guided) light([...seen]);
  if (i) mist(false);
  if (c.crackAt) cracked(false); else if (i > 3 || !guided) cracked(true);
  let snapped = false;
  const cap = caption(c.words);
  say.removeAttribute('aria-live'); bar('pause', 'Pause');
  cap(c.from); fly(story.rects[i], i || !guided ? 2400 : 3400);
  play(c.from, c.to, t => {
    cap(t);
    if (c.crackAt && !snapped && t >= c.crackAt) { snapped = true; cracked(true); crackSound(); poster.classList.add('jolt'); setTimeout(() => poster.classList.remove('jolt'), 500); }
  }, () => touch(i));
}
function touch(i) {
  tidy(); mode = 'touch'; at = i;
  const c = story.scenes[i], next = story.scenes[i + 1];
  if (c.crackAt) cracked(true);
  say.setAttribute('aria-live', 'polite'); bar('pause', 'Hear again');
  speak(c.ask);
  beckon(next ? { at: c.lead ? [OX + c.lead[0], OY + c.lead[1]] : story.marks[i + 1], label: `Go on to ${LAYERS[next.layer].name}`, inner: icon(next.layer), colour: LAYERS[next.layer].colour, go: () => tell(i + 1, guided) }
    : { at: [W / 2, 0], label: 'See the whole picture', inner: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>', colour: '#a94a31', go: () => whole(true) });
  ACTS[c.act](c, text => { speak(text ?? c.done); ready(); });
  fly(c.near ? [OX + c.near[0], OY + c.near[1], c.near[2], c.near[3]] : story.rects[i], 900);
}
const ready = () => beckoning?.classList.add('ready');
function whole(finished) {
  tidy(); $('#whole').hidden = true; mode = 'explore'; guided = false; light('all'); cracked(true); mist(false);
  say.setAttribute('aria-live', 'polite');
  speak(finished ? 'All of it, in one picture. Touch any part to go back to it.' : 'Touch any part of the picture to hear it. Drag to move, pinch or scroll to come closer.');
  story.scenes.forEach((c, i) => { const [x, y] = story.marks[i], L = LAYERS[c.layer]; poster.append(pinAt(x, y, L.name, icon(c.layer), L.colour, () => tell(i, false))); });
  if (story.mine && canShare() && !sharedAs(story.id)) { bar('more', 'Share this memory'); $('#more').onclick = () => askToShare(story.mine); }
  else if (finished) { bar('more', 'Tell your own'); $('#more').onclick = openStudio; }
  fly(wholeRect(), 2600);
}
/* A tap on the drawing itself: go to that part, or, on the part being told, stop listening and start touching. */
function tapped(x, y) {
  let k = 0, near = Infinity;
  story.marks.forEach(([a, b], i) => { const d = Math.hypot(a - x, b - y); if (d < near) [k, near] = [i, d]; });
  const [a, b, w, h] = story.rects[at] || [], here = mode !== 'explore' && x > a && x < a + w && y > b && y < b + h;
  if (!here) tell(k, guided);
  else if (mode === 'tell') touch(at);
  else { poster.classList.remove('hint'); void poster.offsetWidth; poster.classList.add('hint'); }
}
const SAMPLE_COVER = ['#coverTitle', '#coverText', '#credit', '#begin'].map(q => [q, $(q).textContent]);
function cover(other, keepWords) {
  if (!other) { opening = null; if (location.hash) location.hash = ''; }
  if (!keepWords) { SAMPLE_COVER.forEach(([q, t]) => $(q).textContent = t); $('#begin').disabled = false; }
  stop(); show(other || SAMPLE); tidy();
  if (story.audio && voice.dataset.src !== story.audio) voice.src = voice.dataset.src = story.audio; hum.pause(); mode = 'cover'; $('#cover').hidden = false; dock.hidden = $('#bar').hidden = true;
  light('all'); cracked(true); fly(wholeRect(), 0); listOwn();
}

/* ---------- touching ---------- */
let wiped = () => {};
function mist(on) {
  const c = $('.mistc', poster); if (!c) return;
  if (!on) { c.style.opacity = 0; c.style.pointerEvents = 'none'; return; }
  c.hidden = false; c.style.opacity = 1; c.style.pointerEvents = '';
  const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 280, 210);
  for (let i = 0; i < 46; i++) {                // soft banks of cloud, thickest over the lake
    const x = 25 + (i * 61) % 235, y = 48 + (i * 37) % 115, r = 26 + (i * 13) % 22, d = g.createRadialGradient(x, y, 0, x, y, r);
    d.addColorStop(0, 'rgba(255,247,232,.6)'); d.addColorStop(1, 'rgba(255,247,232,0)'); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const cells = new Set(); let was = null;
  c.onpointerdown = c.onpointermove = e => {
    if (e.type === 'pointermove' && e.pointerType !== 'mouse' && !e.buttons) return;
    const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 280, y = (e.clientY - b.top) / b.height * 210;
    if (e.type === 'pointerdown' || !was) was = [x, y];
    g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round';
    for (const [w, a] of [[52, .3], [32, .7]]) { g.lineWidth = w; g.strokeStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.moveTo(...was); g.lineTo(x, y + .01); g.stroke(); }
    for (let k = 0; k <= 4; k++) cells.add(Math.floor((was[0] + (x - was[0]) * k / 4) / 35) + ',' + Math.floor((was[1] + (y - was[1]) * k / 4) / 35));
    was = [x, y];
    if (cells.size > 15) { mist(false); wiped(); }
  };
  c.onpointerleave = () => was = null;
  c.tabIndex = 0; c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mist(false); wiped(); } };
}

/* Things in the drawing that answer. Each: { x, y, w, h (or none, for a flower), text, clip }. */
function things(c, list, found) {
  const left = new Set(list);
  list.forEach(p => {
    const go = () => {
      b.classList.add('seen'); left.delete(p); speak(p.text);
      if (p.clip && !muted) play(p.clip[0], p.clip[1], () => {}, () => {});
      found(p, left.size, b);
    };
    const b = p.w ? spotAt(OX + p.x, OY + p.y, p.w, p.h, p.name, go) : pinAt(OX + p.x, OY + p.y, p.name || 'A jasmine flower', FLOWER, LAYERS[c.layer].colour, go);
    poster.append(b);
  });
}

const ACTS = {
  mist(c, done) {
    const m = $('.mistc', poster);
    if (m.hidden || m.style.opacity === '0') return done();
    wiped = () => { if (mode === 'touch') done(); };
  },
  find(c) { things(c, c.pins, (p, left) => { if (!left) ready(); }); },
  choose(c, done) { things(c, c.pins, (p, left, b) => { if (p.right) { done(p.text); b.classList.add('right'); } }); },

  /* four baskets, each put on the fire at a different time */
  steam(c, done) {
    things(c, c.pins, (p, left, b) => {
      poster.querySelectorAll('.close').forEach(e => e.remove());
      poster.append(el('img', { className: 'close', src: p.look, alt: '', css: box(OX + 490, OY + 1352, 190, 190) }));
      if (p.right) { done(p.text); b.classList.add('right'); }
    });
  },

  /* hold the press in the girl’s hands: strings fall on to the mat below it */
  press(c, done) {
    const at = box(OX + 660, OY + 715, 216, 135), pile = el('canvas', { className: 'work', width: 864, height: 540, css: at }), fall = el('canvas', { className: 'work', width: 864, height: 540, css: at });
    const mat = el('img', { className: 'work', src: 'mat.webp', alt: '', css: box(OX + 666, OY + 760, 204, 86) + 'border-radius:50%' });
    const g = pile.getContext('2d'), f = fall.getContext('2d'), strands = [0, 1, 2, 3, 4];             // five holes, five strings at once
    let p = 0, a = 0, hold = false, busy = false, last = 0;
    const spot = k => { const b = a + k * 1.257, R = .78 * Math.sqrt(p) * (1 - .13 * (k % 3)), w = a * 4.3 + k * 2.1, r = .08 + .11 * p; return [432 + 318 * (Math.cos(b) * R + Math.cos(w) * r), 346 + 112 * (Math.sin(b) * R + Math.sin(w) * r) - 26 * p * (1 - R)]; };
    const reset = () => { p = 0; a = 0; busy = false; g.clearRect(0, 0, 864, 540); pile.classList.remove('flat'); };
    const line = (x, lines, w) => { x.lineJoin = 'round'; for (const [k, s] of [[w + 3, '#a57c6c'], [w, '#fffaf0']]) { x.lineWidth = k; x.strokeStyle = s; x.lineCap = k === w ? 'round' : 'butt'; x.beginPath(); lines.forEach(l => l.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q))); x.stroke(); } };
    const flat = () => { hold = false; busy = true; f.clearRect(0, 0, 864, 540); pile.classList.add('flat'); speak('Too much. They’ve gone flat. Try again, and let go a little sooner.'); setTimeout(() => { if (pile.isConnected) reset(); }, 1500); };
    const frame = now => {
      if (!pile.isConnected || !hold) return;
      const dt = Math.min(50, now - last); last = now;
      const lines = strands.map(k => [spot(k)]);
      for (let i = 0; i < 9; i++) { p += dt / 9 / 3400; a += dt / 9 * .0125; strands.forEach(k => lines[k].push(spot(k))); }
      line(g, lines, 7);
      f.clearRect(0, 0, 864, 540);
      line(f, strands.map(k => { const [x, y] = spot(k), x0 = 362 + k * 35; return Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [x0 + (x - x0) * t * t * t, 10 + (y - 10) * t]; }); }), 7);
      if (p > 1.16) return flat();
      requestAnimationFrame(frame);
    };
    const go = () => { if (busy || hold) return; if (p > .62) reset(); hold = true; last = performance.now(); b.classList.add('seen'); requestAnimationFrame(frame); };
    const letGo = () => { if (!hold) return; hold = false; f.clearRect(0, 0, 864, 540); p > .62 ? done() : speak('Keep going. The mat still has room.'); };
    const b = spotAt(OX + 768, OY + 700, 170, 290, 'Hold the press', () => {});
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); go(); }; b.onpointerup = b.onpointercancel = b.onblur = letGo;
    b.oncontextmenu = e => e.preventDefault();
    b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); go(); } }; b.onkeyup = letGo;
    poster.append(mat, pile, fall, b);
  },

  /* a contributed photo: touch it to come closer, touch again to step back */
  photo(c, done) {
    const [x, y] = story.marks[c.i]; let close = false;
    if (!c.photo) return done();
    const b = spotAt(x, y, 390, 450, 'Look closer at the photo', () => { close = !close; b.classList.add('seen'); fly(close ? [x - 215, y - 245, 430, 490] : story.rects[c.i], 900); done(c.text); });
    poster.append(b);
  },
};

/* ---------- start ---------- */
SAMPLE.scenes.forEach(c => c.words = SAMPLE.words.filter(w => w[1] >= c.from && w[1] < c.to));
$('#begin').onclick = begin;
$('#explore').onclick = () => { enter(); whole(false); };
$('#home').onclick = () => cover();
$('#whole').onclick = () => whole(false);
$('#pause').onclick = () => {
  const r = run; if (mode !== 'tell') return tell(at, guided); if (!r) return;
  r.paused = !r.paused; if (!r.silent) r.paused ? voice.pause() : voice.play();
  bar('pause', r.paused ? 'Play' : 'Pause');
};
$('#mute').onclick = e => { muted = !muted; voice.muted = muted; muted ? hum.pause() : hum.play().catch(() => {}); e.target.textContent = muted ? 'Sound off' : 'Sound on'; e.target.setAttribute('aria-pressed', muted); };
