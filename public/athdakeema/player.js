/* The telling: sound, captions, and what each scene lets you do. */
const say = $('#say'), act = $('#act'), path = $('#path'), lens = $('#lens');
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
    const start = () => { if (run !== me) return; voice.currentTime = from; voice.play().catch(() => { if (run === me) { me.silent = true; me.last = performance.now(); } }); };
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

/* ---------- moving through the story ---------- */
function buildPath() {
  path.replaceChildren(...story.scenes.map((c, i) => {
    const L = LAYERS[c.layer], b = el('button', { css: `--c:${L.colour}`, ariaLabel: `${i + 1}. ${L.name}`, title: L.name, onclick: () => tell(i, guided) });
    b.innerHTML = icon(c.layer) + `<span>${L.short}</span>`; return b;
  }));
}
function mark(i, p) { [...path.children].forEach((b, k) => { b.setAttribute('aria-current', k === i); if (k === i) b.style.setProperty('--p', p); }); }
function enter() {
  $('#cover').hidden = true; dock.hidden = $('#bar').hidden = false;
  $('#path').hidden = false; buildPath();
  if (story.audio && voice.dataset.src !== story.audio) { voice.src = voice.dataset.src = story.audio; }
  if (!muted) hum.play().catch(() => {});
}
function tidy() { stop(); clearPins(); lens.hidden = true; lens.replaceChildren(); lens.className = ''; act.replaceChildren(); }
const cracked = yes => { const w = $('.whole', poster); if (w) w.style.opacity = yes ? 0 : 1; };

function begin() {
  guided = true; seen = new Set(); enter(); light([]); cracked(false); mist(true);
  tell(0, true);
}
function tell(i, inOrder) {
  tidy(); mode = 'tell'; at = i; guided = inOrder;
  const c = story.scenes[i], L = LAYERS[c.layer];
  seen.add(i); if (guided) light([...seen]);
  if (i) mist(false);
  if (c.crackAt) cracked(false); else if (i > 3 || !guided) cracked(true);
  let snapped = false;
  const cap = caption(c.words);
  const pause = el('button', { className: 'soft', textContent: 'Pause', onclick: () => {
    const r = run; if (!r) return;
    r.paused = !r.paused; if (!r.silent) r.paused ? voice.pause() : voice.play();
    pause.textContent = r.paused ? 'Play' : 'Pause';
  } });
  act.append(pause, el('button', { className: 'soft next', textContent: 'Skip to the picture', onclick: () => { if (c.crackAt) cracked(true); touch(i); } }));
  cap(c.from); fly(story.rects[i], i || !guided ? 2400 : 3400);
  play(c.from, c.to, t => {
    cap(t); mark(i, Math.min(1, (t - c.from) / (c.to - c.from)));
    if (c.crackAt && !snapped && t >= c.crackAt) { snapped = true; cracked(true); crackSound(); poster.classList.add('jolt'); setTimeout(() => poster.classList.remove('jolt'), 500); }
  }, () => touch(i));
  mark(i, 0); say.setAttribute('aria-label', L.name);
}
function touch(i) {
  tidy(); mode = 'touch'; at = i; mark(i, 1);
  const c = story.scenes[i], last = i === story.scenes.length - 1;
  const next = el('button', { className: 'soft next', textContent: !guided ? 'Back to the whole picture' : last ? 'See the whole picture' : 'Continue', onclick: () => !guided || last ? whole(guided) : tell(i + 1, true) });
  const again = el('button', { className: 'soft', textContent: 'Hear it again', onclick: () => tell(i, guided) });
  const done = text => { speak(text ?? c.done); next.className = 'main next'; };
  speak(c.ask);
  ACTS[c.act](c, done, act);
  act.append(again, next);
  fly(story.rects[i], 700);
}
function whole(finished) {
  tidy(); mode = 'explore'; guided = false; light('all'); cracked(true); mist(false); mark(-1, 0);
  speak(finished ? 'All of it, in one picture. Touch any mark to go back to that part.' : 'Touch any mark to hear that part. Drag to move, pinch or scroll to come closer.');
  story.scenes.forEach((c, i) => { const [x, y] = story.marks[i], L = LAYERS[c.layer]; poster.append(pinAt(x, y, L.name, icon(c.layer), L.colour, () => tell(i, false))); });
  act.append(el('button', { className: finished ? 'soft' : 'main', textContent: finished ? 'Start again' : 'Tell me the story', onclick: begin }));
  if (finished) act.append(el('button', { className: 'main next', textContent: 'Tell a memory of your own', onclick: openStudio }));
  fly(wholeRect(), 2600);
}
function cover() {
  stop(); show(SAMPLE); tidy(); hum.pause(); mode = 'cover'; $('#cover').hidden = false; dock.hidden = $('#bar').hidden = true;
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
}

function pinsFor(c, inner, done) {
  let left = c.pins.length;
  c.pins.forEach((p, k) => {
    const b = pinAt(OX + p.x, OY + p.y, `Look closer, ${k + 1} of ${c.pins.length}`, inner, LAYERS[c.layer].colour, () => {
      if (!b.classList.contains('seen')) { b.classList.add('seen'); left--; }
      speak(p.text); if (!left) act.querySelector('.next').className = 'main next';
      if (p.clip && !muted) play(p.clip[0], p.clip[1], () => {});
    });
    poster.append(b);
  });
}
function openLens(...kids) {
  const r = room(), d = Math.min(r.h - 90, r.w - 90, 520);
  lens.style.cssText = `width:${d}px;height:${d}px;top:${r.y + r.h / 2}px`; lens.replaceChildren(...kids); lens.hidden = false;
}

const ACTS = {
  mist(c, done) {
    const m = $('.mistc', poster);
    if (m.hidden || m.style.opacity === '0') return done();
    const clear = el('button', { className: 'soft', textContent: 'Clear it for me', onclick: () => { mist(false); wiped(); } });
    wiped = () => { clear.remove(); if (mode === 'touch') done(); }; act.append(clear);
  },
  flowers(c, done) { pinsFor(c, FLOWER, done); },
  pins(c, done) { pinsFor(c, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>', done); },

  press(c, done) {
    const cv = el('canvas', { width: 800, height: 800 }), g = cv.getContext('2d');
    openLens(el('img', { src: 'mat.webp', alt: 'An empty cane mat' }), cv);
    let p = 0, a = 0, hold = false, busy = false, last = 0;
    const spot = k => { const b = a + k * 1.257, R = 268 * Math.sqrt(p) * (1 - .13 * (k % 3)), w = a * 4.3 + k * 2.1, r = 26 + 40 * p; return [400 + Math.cos(b) * R + Math.cos(w) * r, 400 + Math.sin(b) * R + Math.sin(w) * r]; };
    const strands = [0, 1, 2, 3, 4];             // five holes of the press, five strings at once
    const reset = () => { p = 0; a = 0; busy = false; g.clearRect(0, 0, 800, 800); lens.classList.remove('squash'); };
    const flat = () => { hold = false; busy = true; lens.classList.add('squash'); speak('Too much. They’ve gone flat. Try again, and let go a little sooner.'); setTimeout(() => { if (cv.isConnected) reset(); }, 1500); };
    const frame = now => {
      if (!cv.isConnected || !hold) return;
      const dt = Math.min(50, now - last); last = now;
      const lines = strands.map(k => [spot(k)]);
      for (let i = 0; i < 9; i++) { p += dt / 9 / 3400; a += dt / 9 * .0125; strands.forEach(k => lines[k].push(spot(k))); }
      g.lineJoin = 'round';
      for (const [w, s, cap] of [[12, '#a57c6c', 'butt'], [9, '#fffaf0', 'round']]) { g.lineWidth = w; g.strokeStyle = s; g.lineCap = cap; g.beginPath(); lines.forEach(l => l.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); }
      if (p > 1.16) return flat();
      requestAnimationFrame(frame);
    };
    const go = () => { if (busy || hold) return; if (p > .62) reset(); hold = true; last = performance.now(); requestAnimationFrame(frame); };
    const let_ = () => { if (!hold) return; hold = false; p > .62 ? done() : speak('Keep going. The mat still has room.'); };
    const b = el('button', { className: 'main', textContent: 'Hold to press' });
    for (const t of [b, lens]) { t.onpointerdown = e => { t.setPointerCapture(e.pointerId); go(); }; t.onpointerup = t.onpointercancel = let_; }
    b.oncontextmenu = lens.oncontextmenu = e => e.preventDefault();
    b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); go(); } };
    b.onkeyup = b.onblur = let_;
    act.append(b);
  },

  choose(c, done) {
    c.options.forEach(([label, reply, right]) => act.append(el('button', { className: 'soft', textContent: label, onclick: () => {
      if (!right) return speak(reply);
      done(); clearPins(); poster.append(el('div', { className: 'glow', css: 'position:absolute;' + box(OX + 645, OY + 825, 310, 395) }));
    } })));
  },

  steam(c, done) {
    const pics = [1, 2, 3, 4].map(n => el('img', { src: `steam-${n}.webp`, alt: '' }));
    openLens(...pics);
    const s = el('input', { type: 'range', id: 'steam', min: 0, max: 3, step: .01, value: 0, ariaLabel: 'Time in the steamer' });
    const paint = () => { const v = +s.value; pics.forEach((p, i) => p.style.opacity = i <= v ? 1 : Math.max(0, v - i + 1)); };
    s.oninput = () => { paint(); const g = c.stages[Math.round(s.value)]; speak(`${g[0]}. ${g[1]}`); s.setAttribute('aria-valuetext', g[0]); };
    paint();
    act.append(s, el('button', { className: 'main', textContent: 'Take them out', onclick: () => {
      const k = Math.round(s.value);
      if (k === 2) { lens.classList.remove('squash'); void lens.offsetWidth; lens.classList.add('squash'); done(); }
      else speak(k < 2 ? 'Look again. They still shine, so they need more steam.' : 'Too long. They have gone dry and stiff. Go back a little.');
    } }));
  },

  change(c, done) {
    const on = new Set();
    c.changes.forEach(([label, text], k) => { const b = el('button', { className: 'soft sw', textContent: label, onclick: () => {
      const now = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', now); on.add(k);
      now ? speak(text) : speak(c.done); if (on.size === 2) act.querySelector('.next').className = 'main next';
    } }); b.setAttribute('aria-pressed', false); act.append(b); });
  },

  photo(c, done) {
    const [x, y] = story.marks[c.i];
    if (!c.photo) return done();
    poster.append(pinAt(x, y, 'Look closer at the photo', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>', LAYERS[c.layer].colour, () => {
      openLens(el('img', { src: c.photo, alt: 'Photo for this moment', css: 'inset:0;width:100%;height:100%;object-fit:cover;border-radius:50%' })); done(c.text);
    }));
  },
};

/* ---------- start ---------- */
SAMPLE.scenes.forEach(c => c.words = SAMPLE.words.filter(w => w[1] >= c.from && w[1] < c.to));
$('#begin').onclick = begin;
$('#explore').onclick = () => { enter(); whole(false); };
$('#home').onclick = cover;
$('#whole').onclick = () => whole(false);
$('#mute').onclick = e => { muted = !muted; voice.muted = muted; muted ? hum.pause() : hum.play().catch(() => {}); e.target.textContent = muted ? 'Sound off' : 'Sound on'; e.target.setAttribute('aria-pressed', muted); };
