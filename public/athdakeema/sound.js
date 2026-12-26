/* What you hear under the voice: background layers that loop without a gap, and short sounds for things you touch.
   Each looped file repeats itself for .2 s past both ends, so the join is never heard, whatever the browser does with the file. */
const Sound = (() => {
  let ctx = null, out = null, quiet = false, low = false;
  const files = new Map(), layers = {};
  const LONG = { 'music-hoppers.mp3': 44.8, 'music-toddy.mp3': 44.8, 'music-rice.mp3': 44.8, 'ambience.mp3': 26.5, 'toddy-ambience.mp3': 26.4, 'rice-ambience.mp3': 23, 'sound-fire.mp3': 7.2 };   // seconds before each one repeats
  const BASE = { air: .5, music: .5, bed: .5 }, UNDER = { air: .3, music: .17, bed: .22 };     // alone, and under a voice
  const wake = () => {
    try {
      if (!ctx) { ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = quiet ? 0 : 1; out.connect(ctx.destination); }
      if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
    } catch { /* no sound available */ }
    return ctx;
  };
  const load = src => { if (!files.has(src)) files.set(src, fetch(src).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => ctx.decodeAudioData(b)).catch(() => { files.delete(src); return null; })); return files.get(src); };
  const loud = n => (low ? UNDER : BASE)[n] * (layers[n]?.k ?? 1);
  const ease = (g, v, s) => { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(v, ctx.currentTime, s); };
  function layer(name, src) {                       // play this file in this layer, or nothing
    const old = layers[name]; if ((old?.src || null) === (src || null)) return;
    if (old) { delete layers[name]; if (old.node) { ease(old.g, 0, .5); old.node.stop(ctx.currentTime + 2.5); } }
    if (!src || !wake()) return;
    const me = layers[name] = { src, k: 1 };
    load(src).then(b => {
      if (!b || layers[name] !== me) return;
      me.g = ctx.createGain(); me.g.gain.value = 0; me.g.connect(out);
      me.node = ctx.createBufferSource(); me.node.buffer = b; me.node.loop = true; me.node.loopStart = .1; me.node.loopEnd = .1 + LONG[src];
      me.node.connect(me.g); me.node.start(0, .1); ease(me.g, loud(name), 1.2);
    });
  }
  return {
    wake, layer, get out() { return out; }, get layers() { return layers; }, get stuck() { return !!ctx && ctx.state !== 'running'; },
    level(name, k) { const l = layers[name]; if (!l) return; l.k = k; if (l.g) ease(l.g, loud(name), .15); },
    under(yes) { low = yes; if (ctx) for (const n in layers) if (layers[n].g) ease(layers[n].g, loud(n), yes ? .25 : .9); },
    mute(yes) { quiet = yes; if (ctx) ease(out, yes ? 0 : 1, .08); },
    hush() { for (const n of Object.keys(layers)) layer(n, null); },
    ready(names) { if (wake()) names.forEach(n => load(`sound-${n}.mp3`)); },
    play(name, k = .5) {
      if (quiet || !wake()) return;
      load(`sound-${name}.mp3`).then(b => { if (!b) return; const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = k; s.buffer = b; s.playbackRate.value = .94 + Math.random() * .12; s.connect(g).connect(out); s.start(); });
    },
  };
})();
document.addEventListener('visibilitychange', () => { const c = Sound.out?.context; if (c) document.hidden ? c.suspend() : c.resume(); });
