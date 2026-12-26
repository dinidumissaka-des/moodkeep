/* The telling: sound, captions, and what each scene lets you do. */
const voice = new Audio(); voice.preload = 'auto';
/* Load the whole recording first, so that jumping between scenes works on any server. */
const fetchVoice = s => s.fetched ??= fetch(s.audio).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { s.audio = URL.createObjectURL(b); }).catch(() => {});
let mode = 'cover', at = 0, full = true, seen = new Set(), did = new Set(), run = null, muted = false, blocked = false;   // full: the whole picture keeps its colour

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
    if (me.t >= to || (!me.silent && voice.ended)) { me.done = true; voice.pause(); Sound.under(false); clearInterval(me.timer); onEnd && onEnd(); }
  };
  me.tick = tick; me.timer = setInterval(tick, 40);
  Sound.under(true);
  if (!me.silent) {
    const start = () => { if (run !== me) return; voice.currentTime = from; if (!me.paused) voice.play().catch(e => { if (run === me && e.name !== 'AbortError') { me.silent = true; me.last = performance.now(); if (e.name === 'NotAllowedError') needTap(); } }); };
    voice.readyState ? start() : (voice.addEventListener('loadedmetadata', start, { once: true }), voice.addEventListener('error', () => { me.silent = true; me.last = performance.now(); }, { once: true }));
  }
  return me;
}
function stop() { if (run) { clearInterval(run.timer); run.done = true; } run = null; voice.pause(); Sound.under(false); }
/* Browsers keep a page silent until it is clicked or touched, and scrolling does not count. Until then the captions carry on alone. */
function needTap() { blocked = true; $('#mute').textContent = 'Turn sound on'; }
addEventListener('click', e => {
  if (!blocked) return; blocked = false; $('#mute').textContent = 'Sound on'; if (e.target.id === 'mute') e.stopPropagation();
  Sound.wake();
  const r = run; if (r && r.silent && !r.paused && !r.done && story.audio) { voice.currentTime = r.t; voice.play().then(() => { if (run === r) r.silent = false; }).catch(() => {}); }
}, true);
const NOISES = {                                      // [seconds, tone, sharpness, loudness at sample i of n]
  crack: [.35, 1300, .8, (i, n) => Math.exp(-i / 900) + (i > n * .25 ? .7 * Math.exp(-(i - n * .25) / 1600) : 0)],
  knock: [.16, 420, 3, i => 4 * Math.exp(-i / 700)],
  cut: [.22, 3400, 1.2, (i, n) => .6 * Math.sin(Math.PI * i / n) ** 2],
};
NOISES.fizz = [2.6, 6200, 1.5, (() => { let pop = 0; return (i, n) => { pop = Math.random() < .0022 ? Math.random() : pop * .985; return (pop * 1.1 + .035) * Math.sin(Math.PI * i / n); }; })()];
NOISES.tick = [.09, 2600, 5, i => 3 * Math.exp(-i / 380)];
const sfx = (name, k) => NOISES[name] ? noise(name) : Sound.play(name, k);
function noise(kind) {
  if (muted || !Sound.wake()) return;
  try {
    const [secs, tone, q, loud] = NOISES[kind], a = Sound.out.context, n = Math.round(a.sampleRate * secs), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * loud(i, n);
    const s = a.createBufferSource(), f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = tone; f.Q.value = q;
    s.buffer = b; s.connect(f).connect(Sound.out); s.start();
  } catch { /* no sound available */ }
}

/* ---------- moving through the story: the picture is the only control ---------- */
const bar = (id, text) => { const b = $('#' + id); b.hidden = !text; if (text) b.textContent = text; };
const HANDS = { kitchen: ['press'], grove: ['rope'], hearth: ['swish', 'wash', 'pour', 'wood', 'bubble', 'spoon'] };      // sounds that belong to an activity
function enter() {
  if (story.audio && voice.dataset.src !== story.audio) { voice.src = voice.dataset.src = story.audio; }
  Sound.layer('air', story.ambience || SAMPLE.ambience); Sound.layer('music', story.music);
  Sound.ready([...new Set(['leaf', 'paper', ...story.scenes.flatMap(c => (c.pins || []).map(p => p.sound)), ...(HANDS[story.extras] || [])].filter(n => n && !NOISES[n]))]);
  if (!story.audio) setTimeout(() => { if (mode !== 'cover' && Sound.stuck) needTap(); }, 400);
}
function tidy() { stop(); clearPins(); beckon(null); $('#whole').hidden = !full && !story.mine; closer = null; dock.classList.remove('go', 'wait'); $('#ring').classList.remove('over'); bar('pause'); bar('more'); }
const cracked = yes => { const w = $('.whole', poster); if (w) w.style.opacity = yes ? 0 : 1; };

/* ---------- the scroll ---------- */
let trip = 0, rest = 0, was = 0, here = 0, way = 1, landed = 0;   // the running journey, the pause timer, last position, the stop we are at, direction, when the last journey ended
function look() {                                     // what the scroll position alone decides
  const p = pos(), c = $('#cover');
  const was = dock.hidden; c.style.opacity = Math.max(0, 1 - p * 3.2); c.hidden = p > .32; dock.hidden = $('#bar').hidden = p <= .32;
  if (was && !dock.hidden && say.firstChild) { tear(); perch(true); }     // a note has no size, and so no place, until it can be seen
}
function travel(k) {                                  // go to a stop, starting its part at once so that voice and camera move together
  halted(); clearTimeout(rest); free = false; stage.classList.remove('free');
  const from = track.scrollTop, to = k * seg(), ms = calm ? 0 : Math.min(3200, 900 + 700 * Math.abs(to - from) / seg()), t0 = performance.now();
  if (k !== here || mode === 'away') arrive(k);
  if (Math.abs(to - from) < 2) return glide();
  const step = now => {
    const t = ms ? Math.min(1, (now - t0) / ms) : 1, e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    track.scrollTop = was = from + (to - from) * e; look(); glide();
    if (t < 1) trip = requestAnimationFrame(step); else { halted(); landed = performance.now(); }
  };
  track.classList.add('going'); trip = requestAnimationFrame(step);          // 'going' also ends the browser's own momentum
}
function arrive(k) {
  const first = mode === 'cover'; if (k && !first) Sound.play('leaf', .35); here = k;
  if (!k) return front();
  if (first) { enter(); full = k === stops(); seen = new Set(); did = new Set(); if (!full) { light([]); cracked(false); } }
  k === stops() ? whole() : tell(k - 1);
}
/* One scroll, one swipe or one key press moves one stop, however hard it is. Nothing can be skipped. */
let finger = false;
const halted = () => { cancelAnimationFrame(trip); trip = 0; track.classList.remove('going'); };
/* The way on opens when the scene's own activity is done. Going back is always free. */
const locked = () => here > 0 && here < stops() && !did.has(here - 1);
function hold() {
  $('#on').textContent = mode === 'tell' ? story.scenes[at].act === 'look' ? 'Listen first, then go on' : 'Listen, or tap the picture to start' : 'Finish this scene first, then go on';
  dock.classList.add('wait'); clearTimeout(hold.t); hold.t = setTimeout(() => dock.classList.remove('wait'), 2600);
  poster.classList.remove('hint'); void poster.offsetWidth; poster.classList.add('hint');
}
const hop = d => { if (d > 0 && locked()) return hold(); if (d > 1 && !full) d = 1; const k = Math.min(stops(), Math.max(0, here + d)); if (k !== here || mode === 'away') travel(k); };
const shut = () => !studio.hidden || $('#begin').disabled;

const roll = { t: 0, sum: 0, spent: false, dir: 0, low: 0, top: 0 };     // the wheel turn or trackpad flick that is going on
track.addEventListener('wheel', e => {
  if (e.ctrlKey || e.metaKey || !studio.hidden) return;
  const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1);
  if (!d || Math.abs(e.deltaX) > Math.abs(d)) return;
  for (let n = e.target; n && n !== track; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY) && (d > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0)) return;
  e.preventDefault(); if (shut()) return;
  const now = e.timeStamp, dir = Math.sign(d), size = Math.abs(d);
  const fresh = now - roll.t > 180 || dir !== roll.dir                          // a pause, or the other way
    || !trip && size > 24 && size > roll.low * 3                                // a new flick on top of the old one's tail
    || !trip && size >= 40 && size >= roll.top * .8 && now - landed > 900;      // a wheel that is simply kept turning (a flick fades, a wheel does not)
  if (fresh) { roll.sum = 0; roll.spent = false; roll.low = roll.top = size; }
  roll.t = now; roll.dir = dir; roll.low = Math.min(roll.low, size); roll.top = Math.max(roll.top, size); roll.sum += size;
  if (roll.spent || roll.sum < 12) return;
  roll.spent = true; if (!trip || dir !== way) { way = dir; hop(dir); }
}, { passive: false });

track.addEventListener('keydown', e => {
  if (e.target.closest('button,input,textarea,a,audio') || e.ctrlKey || e.metaKey || e.altKey) return;
  const d = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1, Home: -99, End: 99 }[e.key]; if (!d) return;
  e.preventDefault(); if (e.repeat || shut() || trip && Math.sign(d) === way) return;
  way = Math.sign(d); hop(d);
});

// a finger moves the picture itself, and the picture takes over when it lets go
track.addEventListener('touchstart', () => { finger = true; }, { passive: true });
for (const n of ['touchend', 'touchcancel']) track.addEventListener(n, e => { finger = e.touches.length > 0; if (!finger) drift(); }, { passive: true });
function wait() { clearTimeout(rest); rest = setTimeout(drift, 130); }
function drift() {
  if (trip || finger || !studio.hidden) return;
  const off = pos() - here;
  if (off > .03 && way > 0 && locked()) { hold(); return travel(here); }
  travel(Math.abs(off) < .03 || Math.sign(off) !== way ? here : here + way);
}
track.addEventListener('scroll', () => {
  let y = track.scrollTop; if (trip || Math.abs(y - was) < 1) return;
  const far = Math.max((here - 1) * seg(), Math.min((here + (locked() ? .12 : 1)) * seg(), y)); if (Math.abs(far - y) > 1) track.scrollTop = y = far;
  way = y > was ? 1 : y < was ? -1 : way; was = y; free = false; stage.classList.remove('free');
  if (mode !== 'cover' && mode !== 'away' && Math.abs(pos() - here) > .45) { tidy(); mode = 'away'; say.replaceChildren(); Deep.leaves(null); }
  look(); glide(); wait();
}, { passive: true });
addEventListener('resize', () => { if (!story) return; lay(); halted(); track.scrollTop = was = here * seg(); look(); glide(true); });

function begin() { track.focus({ preventScroll: true }); travel(1); }
function tell(i) {
  tidy(); mode = 'tell'; at = i;
  const c = story.scenes[i];
  for (let k = 0; k <= i; k++) seen.add(k);
  light(full ? 'all' : [...seen]);
  if (c.act === 'cross') walkTo(0);
  Deep.leaves(i);
  if (c.crackAt) cracked(false); else if (i > 3 || full) cracked(true);
  Sound.layer('bed', c.bed); title(c.name || LAYERS[c.layer].name, c.layer);
  let snapped = false;
  const cap = caption(c.words);
  say.removeAttribute('aria-live'); bar('pause', 'Pause');
  cap(c.from); glide();
  play(c.from, c.to, t => {
    cap(t);
    if (c.crackAt && !snapped && t >= c.crackAt) { snapped = true; cracked(true); noise('crack'); poster.classList.add('jolt'); setTimeout(() => poster.classList.remove('jolt'), 500); }
  }, () => touch(i));
}
function touch(i) {
  tidy(); mode = 'touch'; at = i;
  const c = story.scenes[i], next = story.scenes[i + 1];
  if (c.crackAt) cracked(true);
  say.setAttribute('aria-live', 'polite'); bar('pause', 'Hear again');
  Sound.layer('bed', c.bed); title(c.name || LAYERS[c.layer].name, c.layer); Sound.play('paper', .3);
  beckon(next ? { at: c.lead ? [OX + c.lead[0], OY + c.lead[1]] : story.marks[i + 1], label: `Go on to ${next.name || LAYERS[next.layer].name}`, inner: icon(next.layer), colour: LAYERS[next.layer].colour, go: () => travel(i + 2) }
    : { at: c.lead ? [OX + c.lead[0], OY + c.lead[1]] : [W / 2, 0], label: 'See the whole picture', inner: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>', colour: '#a94a31', go: () => travel(stops()) });
  closer = c.near ? [OX + c.near[0], OY + c.near[1], c.near[2], c.near[3]] : null; say.replaceChildren(); if (did.has(i)) ready();
  ACTS[c.act](c, text => { speak(text ?? c.done); ready(); });
  if (!say.firstChild) speak(c.ask); glide();
}
const ready = () => { did.add(at); beckoning?.classList.add('ready'); dock.classList.remove('wait'); $('#on').textContent = 'Scroll to go on'; dock.classList.add('go'); };
function whole() {
  const finished = seen.size === story.scenes.length;
  tidy(); Deep.leaves(null); $('#whole').hidden = true; mode = 'explore'; full = true; light('all'); cracked(true);
  say.setAttribute('aria-live', 'polite'); title(''); Sound.layer('bed', null);
  const words = finished ? story.end || 'All of it, in one picture. Touch any part to go back to it.' : 'Touch any part of the picture to hear it.';
  story.scenes.forEach((c, i) => { const [x, y] = story.marks[i], L = LAYERS[c.layer]; poster.append(pinAt(x, y, c.name || L.name, icon(c.layer), L.colour, () => travel(i + 1))); });
  speak(words);
  if (story.mine && canShare() && !sharedAs(story.id)) { bar('more', 'Share this memory'); $('#more').onclick = () => askToShare(story.mine); }
  else if (finished) { bar('more', 'Tell your own'); $('#more').onclick = openStudio; }
  glide();
}
/* A tap on the drawing itself: go to that part, or, on the part being told, stop listening and start touching. */
function tapped(x, y) {
  let k = 0, near = Infinity;
  story.marks.forEach(([a, b], i) => { const d = Math.hypot(a - x, b - y); if (d < near) [k, near] = [i, d]; });
  const [a, b, w, h] = story.rects[at] || [], inside = mode !== 'explore' && x > a && x < a + w && y > b && y < b + h;
  if (!inside) mode !== 'explore' && k + 1 > here ? hop(1) : travel(k + 1);
  else if (mode === 'tell') story.scenes[at].act === 'look' && !did.has(at) ? hold() : touch(at);
  else { poster.classList.remove('hint'); void poster.offsetWidth; poster.classList.add('hint'); }
}
let picked = SAMPLE;                                  // which illustrated story the cover offers
function openStory(s) { picked = s; cover(); if (!calm) world.animate([{ clipPath: `circle(0 at ${W / 2}px ${H / 2}px)` }, { clipPath: `circle(${H * .6}px at ${W / 2}px ${H / 2}px)` }], { duration: 1100, easing: 'cubic-bezier(.3,0,.2,1)' }); }
const picks = STORIES.map(s => { const b = el('button', { onclick: () => openStory(s) }, el('img', { src: s.thumb, alt: '', width: 40, height: 40 }), s.pick); $('#picks').append(b); return b; });
function front() {                                    // the cover, whichever memory is on it
  tidy(); Deep.leaves(null); mode = 'cover'; at = 0; full = true; Sound.hush(); title(''); light('all'); cracked(true); glide();
}
function cover(other, keepWords) {
  if (!other) { const hash = picked === SAMPLE ? '' : picked.id; opening = hash || null; if (location.hash.slice(1) !== hash) location.hash = hash; }
  const now = other || picked; if (now.art) fetchVoice(now);
  picks.forEach((b, i) => b.setAttribute('aria-pressed', STORIES[i] === now));
  if (!keepWords) { for (const [q, t] of [['#coverTitle', now.title], ['#coverText', now.about], ['#credit', now.credit], ['#begin', 'Begin with sound']]) if (t) $(q).textContent = t; $('#begin').disabled = false; }
  halted(); clearTimeout(rest); stop(); show(now); free = false; stage.classList.remove('free'); track.scrollTop = was = here = 0;
  if (story.audio && voice.dataset.src !== story.audio) voice.src = voice.dataset.src = story.audio;
  front(); look(); listOwn(); glide(true);
}

/* ---------- touching ---------- */
/* Things in the drawing that answer. Each: { x, y, w, h (or none, for a flower), text, clip }. */
function things(c, list, found) {
  const left = new Set(list);
  list.forEach(p => {
    const go = () => {
      b.classList.add('seen'); left.delete(p); speak(p.text); sfx(p.sound || 'leaf', .7);
      if (p.fizz) { noise('fizz'); poster.classList.add('fizzing'); setTimeout(() => poster.classList.remove('fizzing'), 3200); }
      if (p.clip && !muted) play(p.clip[0], p.clip[1], () => {}, () => {});
      found(p, left.size, b);
    };
    const b = p.w ? spotAt(OX + p.x, OY + p.y, p.w, p.h, p.name, go) : pinAt(OX + p.x, OY + p.y, p.name || 'A jasmine flower', FLOWER, LAYERS[c.layer].colour, go);
    poster.append(b);
  });
}

function walkTo(p, tilt = 0) { const m = $('.walker', poster); if (m) m.style.transform = `translateX(${p * (WALK.to - WALK.from)}px) rotate(${calm ? 0 : tilt}deg)`; }

const ACTS = {
  look(c, done) { done(); },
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
    const creak = () => { if (b.isConnected && hold) { Sound.play('press', .7); setTimeout(creak, 1500); } };
    const go = () => { if (busy || hold) return; if (p > .62) reset(); hold = true; last = performance.now(); b.classList.add('seen'); requestAnimationFrame(frame); creak(); };
    const letGo = () => { if (!hold) return; hold = false; f.clearRect(0, 0, 864, 540); p > .62 ? done() : speak('Keep going. The mat still has room.'); };
    const b = spotAt(OX + 768, OY + 700, 170, 290, 'Hold the press', () => {});
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); go(); }; b.onpointerup = b.onpointercancel = b.onblur = letGo;
    b.oncontextmenu = e => e.preventDefault();
    b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); go(); } }; b.onkeyup = letGo;
    b.style.touchAction = 'none'; poster.append(mat, pile, fall, b);
  },

  /* the husks on the trunk, from the ground up: each one shows the next */
  climb(c, done) {
    const step = k => { closer = [OX + 10, OY + Math.min(640, Math.max(416, c.pins[k].y - 230)), 330, 370]; glide(); things(c, [c.pins[k]], p => { if (c.pins[k + 1]) step(k + 1); else done(p.text); }); };
    step(0);
  },

  /* hold the tapper and he walks; the ropes swing more the longer he goes without stopping */
  cross(c, done) {
    let p = 0, swing = 0, hold = false, tired = false, there = false, last = 0;
    const man = $('.walker', poster), b = spotAt(OX + WALK.from + 71, OY + 310, 130, 182, 'Hold to walk the ropes', () => {});
    walkTo(0);
    const frame = now => {
      if (!b.isConnected || there) return;
      const dt = Math.min(50, now - last) / 1000; last = now;
      if (hold && !tired) { p = Math.min(1, p + dt / 3.6); swing += dt / 1.7; } else swing = Math.max(0, swing - dt / .9);
      if (swing >= 1 && !tired && p < 1) { tired = true; speak('The ropes are swinging. Let go, and let them settle.'); }
      if (tired && !hold && swing < .3) { tired = false; speak('Steady. Now go on.'); }
      walkTo(p, Math.sin(now / 130) * swing * 7); b.style.setProperty('--go', p * (WALK.to - WALK.from) + 'px');
      if (p >= 1) { there = true; hold = false; walkTo(1); b.classList.add('right'); return done(); }
      if (hold || swing > 0) requestAnimationFrame(frame); else walkTo(p);
    };
    const creak = () => { if (b.isConnected && hold) { Sound.play('rope', .25 + swing * .5); setTimeout(creak, 900); } };
    const go = () => { if (hold || there) return; hold = true; creak(); b.classList.add('seen'); const still = !swing; last = still ? performance.now() : last; if (still) requestAnimationFrame(frame); };
    const letGo = () => { if (hold) { hold = false; b.classList.remove('seen'); } };
    b.onpointerdown = e => { b.setPointerCapture(e.pointerId); go(); }; b.onpointerup = b.onpointercancel = b.onblur = letGo;
    b.oncontextmenu = e => e.preventDefault();
    b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); go(); } }; b.onkeyup = letGo;
    b.style.touchAction = 'none'; man.after(b);
  },

  /* mallet, then knife, then the pot by the next morning */
  beat(c, done) {
    let n = 0; const DAYS = ['Day one.', 'Day two.', 'Day three.'];
    const burst = (x, y) => { const h = el('i', { className: 'hit', css: box(OX + x - 45, OY + y - 45, 90, 90) }); poster.append(h); setTimeout(() => h.remove(), 380); };
    const b = spotAt(OX + 258, OY + 213, 90, 90, 'Beat the stalk with the mallet', () => {
      n++; noise('knock'); burst(272, 232);
      if (n < 9) return speak(DAYS[Math.floor((n - 1) / 3)] + ' ' + 'Knock. '.repeat((n - 1) % 3 + 1).trim());
      b.remove(); speak(c.cut);
      const tip = spotAt(OX + 290, OY + 264, 56, 56, 'Cut the tip of the stalk', () => {
        noise('cut'); burst(296, 272); tip.remove(); poster.classList.add('dripping'); speak(c.drip);
        const pot = spotAt(OX + 299, OY + 339, 76, 80, 'The pot under the flower', () => { pot.classList.add('right'); done(); });
        poster.append(pot);
      });
      poster.append(tip);
    });
    poster.append(b);
  },

  /* a contributed photo: touch it to come closer, touch again to step back */
  photo(c, done) {
    const [x, y] = story.marks[c.i]; let close = false;
    if (!c.photo) return done();
    const b = spotAt(x, y, 390, 450, 'Look closer at the photo', () => { close = !close; b.classList.add('seen'); closer = close ? [x - 215, y - 245, 430, 490] : null; glide(); done(c.text); });
    poster.append(b);
  },
};

/* ---------- start ---------- */
for (const s of STORIES) s.scenes.forEach(c => c.words = s.words.filter(w => w[1] >= c.from && w[1] < c.to));
$('#begin').onclick = begin;
$('#explore').onclick = () => travel(stops());
$('#home').onclick = () => cover();
$('#whole').onclick = () => travel(stops());
$('#pause').onclick = () => {
  const r = run; if (mode !== 'tell') { free = false; return tell(at); }
  if (!r) return;
  r.paused = !r.paused; if (!r.silent) r.paused ? voice.pause() : voice.play();
  bar('pause', r.paused ? 'Play' : 'Pause');
};
$('#mute').onclick = e => { muted = !muted; voice.muted = muted; Sound.mute(muted); e.target.textContent = muted ? 'Sound off' : 'Sound on'; e.target.setAttribute('aria-pressed', muted); };
