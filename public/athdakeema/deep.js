/* Depth. The drawing is one flat picture, so each story has a map of it (*-map.webp):
   red is how near a thing is, green is what the wind moves, blue is what flows (steam, water).
   A shader uses the map to slide near and far things at different speeds while the view travels, and for wind and water.
   The pointer never bends the drawing: it only lights it, and moves the leaves that hang in front.
   Without WebGL, or on a very slow machine, the plain picture stays. */
const Deep = (() => {
  const cv = el('canvas', { id: 'deep', hidden: true }), near = el('div', { id: 'near' });
  cv.setAttribute('aria-hidden', 'true'); near.setAttribute('aria-hidden', 'true'); world.before(cv); $('#petals').before(near);
  const V = { x: 0, y: 0 }, aim = { x: 0, y: 0, t: -1e9, mouse: false }, ptr = { x: 0, y: 0, on: 0 }, lens = { box: [0, 0, 1, 1], on: 0, to: 0 };
  let gl = null, prog, at$ = {}, tex = [], shown = null, wantId = 0, map = null, focus = .5, lit = [], litTo = [], quality = 1, slow = 0, last = 0, raf = 0;
  const SCENES = 12;

  const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;
uniform sampler2D art,plain,map;uniform vec2 res,V,ptr;uniform vec3 cam;uniform vec4 lens,show[${SCENES}];uniform float on[${SCENES}],all,F,T,hov,lift,lod,dpr;
out vec4 o;const vec2 S=vec2(960.,1920.);
vec3 M(vec2 q){return textureLod(map,q/S,0.).rgb;}
float D(vec2 q){return M(q).r;}
void main(){
  vec2 p=cam.xy+(vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/dpr-res/dpr*.5)/cam.z;
  if(p.x<0.||p.y<0.||p.x>S.x||p.y>S.y){o=vec4(0.);return;}
  vec2 e=(p-lens.xy)/lens.zw;float under=lift*(1.-smoothstep(.75,1.25,length(e)));
  vec2 q=p;
  if(dot(V,V)>.04){                                         // walk down from the nearest sheet until the drawing is met
    const float N=16.;float h0=1.15,g0=1.;
    for(float i=1.;i<=N;i++){float h=1.15*(1.-i/N),g=h-D(p+V*(h-F));if(g<=0.){h=mix(h,h0,clamp(-g/(g0-g),0.,1.));q=p+V*(h-F);break;}h0=h;g0=g;}
  }
  vec3 m=M(q);float l=distance(p,ptr);
  q.x+=m.g*(.35+m.r)*(sin(T*.9+q.y*.012+q.x*.006)*3.2+sin(T*2.3+q.x*.04)*1.);
  q.y+=m.g*(.35+m.r)*sin(T*1.1+q.x*.014)*1.6;
  q+=m.b*vec2(sin(q.y*.045+T*1.7)*2.6,sin(q.x*.05+T*1.2)*1.3);
  q=clamp(q,vec2(1.),S-1.);
  float c=all;for(int i=0;i<${SCENES};i++){if(on[i]>0.){vec2 k=(q-show[i].xy)/show[i].zw;c=max(c,on[i]*(1.-smoothstep(.66,1.,length(k))));}}
  vec3 a=textureLod(art,q/S,lod).rgb;
  if(c<.999)a=mix(textureLod(plain,q/S,max(0.,lod-1.)).rgb,a,c);
  a+=vec3(.09,.07,.03)*under+vec3(.03,.025,.01)*hov*exp(-l*l/16000.);
  o=vec4(a,1.);
}`;
  function start() {
    if (gl || calm) return gl; const g = cv.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' });
    if (!g || g.getParameter(g.MAX_TEXTURE_SIZE) < 3840) return null;
    prog = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(x)); return null; } g.attachShader(prog, x); }
    g.linkProgram(prog); if (!g.getProgramParameter(prog, g.LINK_STATUS)) return null;
    g.useProgram(prog); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(prog, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    for (const n of ['art', 'plain', 'map', 'res', 'V', 'ptr', 'cam', 'lens', 'show', 'on', 'all', 'F', 'T', 'hov', 'lift', 'lod', 'dpr']) at$[n] = g.getUniformLocation(prog, n);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); off(); gl = undefined; });
    return gl = g;
  }
  function off() { shown = null; cv.hidden = true; poster?.classList.remove('deep'); }
  const picture = src => fetch(src).then(r => r.ok ? r.blob() : Promise.reject(src)).then(b => createImageBitmap(b));

  /* the story on the cover has changed */
  async function show(s) {
    const id = ++wantId, t0 = performance.now(); off(); map = null; lit = []; leaves(null);
    if (gl === undefined || !s.art || calm) return;
    try {
      const pics = await Promise.all([s.art, s.untold, s.map].map(picture)); if (id !== wantId) return;
      const c = el('canvas', { width: 240, height: 480 }), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.drawImage(pics[2], 0, 0, 240, 480); map = x.getImageData(0, 0, 240, 480).data;
      await new Promise(r => setTimeout(r, Math.max(0, 1200 - performance.now() + t0)));               // let the cover open first
      if (id !== wantId || !start()) return;
      tex.forEach(t => gl.deleteTexture(t));
      tex = pics.map((p, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p); p.close();
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (i < 2) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        return t; });
      ['art', 'plain', 'map'].forEach((n, i) => gl.uniform1i(at$[n], i));
      const box = new Float32Array(SCENES * 4); s.scenes.forEach((k, i) => box.set([k.show[0] + k.show[2] / 2, k.show[1] + k.show[3] / 2, k.show[2] / 2, k.show[3] / 2], i * 4)); gl.uniform4fv(at$.show, box);
      shown = s; lit = [...litTo]; slow = 0; last = 0; [...poster.children].forEach(sink); draw(performance.now()); cv.hidden = false; poster.classList.add('deep');
    } catch (e) { console.warn('The plain picture stays:', e); }
  }

  /* how near the drawing is at a place in it, 0 to 1 */
  const depth = (x, y) => map ? map[(Math.min(479, Math.max(0, y >> 2)) * 240 + Math.min(239, Math.max(0, x >> 2))) * 4] / 255 : .5;
  /* things laid on the drawing slide along with the part they lie on */
  function sink(e) { if (e.nodeType !== 1 || !e.style || e.matches('.frame,.untold,.told,.part')) return; const s = e.style, x = parseFloat(s.left) + (parseFloat(s.width) || 0) / 2, y = parseFloat(s.top) + (parseFloat(s.height) || 0) / 2; s.setProperty('--d', e.matches('.arch') ? .85 : e.matches('.quote') ? .3 : e.matches('.puff,.ember') ? .6 : depth(x - OX, y - OY).toFixed(3)); }
  const watch = new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(sink)));

  function light(which) { litTo = story.scenes.map((c, i) => which === 'all' || which.includes(i) ? 1 : 0); litTo.all = which === 'all' ? 1 : 0; }

  /* ---------- leaves that hang in front of everything ---------- */
  const PLANTS = { kitchen: ['banana', 'jasmine'], grove: ['palm', 'banana'], hearth: ['paddy', 'jasmine'] };
  let hung = '';
  function leaves(i) {
    const key = i === null ? '' : story.id + i; if (key === hung) return; hung = key;
    for (const o of near.children) { o.classList.add('gone'); setTimeout(() => o.remove(), 1000); }
    if (i === null || calm) return;
    const c = story.scenes[i], v = sight(i + 1), w = innerWidth, h = innerHeight, set = PLANTS[story.extras] || ['jasmine', 'palm'], size = Math.min(w > 800 ? w * .3 : w * .5, h * .5);
    const flat = (x, y, a, b) => [w / 2 + (x - v.x) * v.s, h / 2 + (y - v.y) * v.s, a * v.s, b * v.s], shut = [];
    for (const p of c.pins || []) shut.push(flat(OX + p.x - (p.w || 60) / 2, OY + p.y - (p.h || 60) / 2, p.w || 60, p.h || 60));
    for (const k of [c.near, ...(c.keep || [])]) if (k) shut.push(flat(OX + k[0], OY + k[1], k[2], k[3]));
    const [mx, my] = story.marks[i]; shut.push(flat(mx - 60, my - 60, 120, 120));
    const price = (l, t) => { const x = l ? 0 : w - size * .7, y = t ? 0 : h - size * .62; return shut.reduce((n, [a, b, d, e]) => n + Math.max(0, Math.min(x + size * .7, a + d) - Math.max(x, a)) * Math.max(0, Math.min(y + size * .62, b + e) - Math.max(y, b)), 0) / (size * size) + (t ? .05 : 0); };
    const spots = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([l, t]) => [price(l, t), l, t]).sort((a, b) => a[0] - b[0]);
    const first = spots.find(p => p[0] < .12); if (!first) return;
    const other = spots.find(p => p[0] < .12 && p[1] !== first[1]);
    [first, other].forEach((p, n) => {
      if (!p) return; const [, l, t] = p, name = set[(i + n) % 2], up = name === 'banana' || name === 'paddy';
      const img = el('img', { src: `leaf-${name}.webp`, alt: '', css: `--turn:${t ? (up ? 150 : 0) : up ? 24 : 0}deg;${t && !up ? '--flip:-1;' : ''}` });
      const o = el('div', { className: `sprig ${l ? 'l' : 'r'} ${t ? 't' : 'b'}`, css: `width:${size}px;height:${size}px;--side:${l ? 1 : -1}` + (n ? ';filter:blur(1.6px)' : '') }, el('div', {}, el('span', { css: `animation-delay:${-n * 2.1}s` }, img))); o.pull = Math.min(1, w / 1300) * (n ? 175 : 130);
      o.classList.add('gone'); near.append(o); void o.offsetWidth; requestAnimationFrame(() => o.classList.remove('gone'));
    });
  }

  /* ---------- every frame ---------- */
  const ease = (a, b, dt, ms) => a + (b - a) * (1 - Math.exp(-dt / ms));
  function step(now) {
    raf = requestAnimationFrame(step); if (!story || !poster || !studio.hidden) return;
    const dt = Math.min(80, now - (last || now)), gap = now - last; last = now;
    const idle = now - aim.t > 3500, w = calm ? cam : wanted(), scene = mode === 'tell' || mode === 'touch';
    const still = calm || story.art && shown !== story;             // the plain picture does not slide, so nothing on it may either
    if (still) { V.x = V.y = 0; } else {
      const go = d => free || !trip && Math.abs(pos() - here) < .002 ? 0 : Math.max(-1, Math.min(1, d * cam.s / 260)), lean = Math.min(26, 58 / cam.s);
      V.x = ease(V.x, go(w.x - cam.x) * lean, dt, 210); V.y = ease(V.y, go(w.y - cam.y) * lean * .6, dt, 210);
      ptr.on = ease(ptr.on, idle && !ptr.down ? 0 : 1, dt, 260);
    }
    // the camera looks towards the mouse, and wanders a little by itself when there is none. It holds still while something is pressed
    if (!calm && !free && !ptr.held) {
      const by = aim.mouse && aim.t > 0 && aim.t < Infinity, x = by ? aim.x : Math.sin(now / 4300) * .5, y = by ? aim.y : Math.cos(now / 5600) * .5;
      const a = ease(pan.x, x, dt, 330), b = ease(pan.y, y, dt, 330);
      if (Math.abs(a - pan.x) + Math.abs(b - pan.y) > .0003) { pan.x = a; pan.y = b; glide(); }
    }
    // when a scene is taller than the screen, going near the top or bottom edge looks further up or down;
    // without a pointer the view drifts by itself. It holds still while someone is on a thing, so that nothing slides away from under them
    if (scene && !free && !ptr.held && !on?.isConnected) {
      const to = aim.t === Infinity ? aim.y : !idle ? (aim.y < -.6 ? -1 : aim.y > .6 ? 1 : tilt) : calm ? 0 : mode === 'touch' && aim.mouse && aim.t > 0 ? tilt : mode === 'tell' && run ? 1.8 * Math.min(1, (run.t - run.from) / (run.to - run.from)) - .9 : Math.sin(now / 4200);
      const t = ease(tilt, to, dt, 420); if (Math.abs(t - tilt) > .0004) { tilt = t; glide(); }
    }
    const m = mode === 'cover' || mode === 'explore' ? .5 : depth(story.marks[at][0] - OX, story.marks[at][1] - OY); focus = ease(focus, m, dt, 500);
    lens.on = ease(lens.on, lens.to, dt, 150);
    const s = poster.style, now3 = V.x.toFixed(2) + ' ' + V.y.toFixed(2) + ' ' + focus.toFixed(3);
    if (s.now3 !== now3) { const [a, b, f] = (s.now3 = now3).split(' '); s.setProperty('--vx', a); s.setProperty('--vy', b); s.setProperty('--f', f); }
    if (still) return;
    for (const o of near.children) o.firstChild.style.transform = `translate(${(-pan.x * o.pull).toFixed(1)}px,${(-pan.y * .6 * o.pull).toFixed(1)}px)`;
    if (shown !== story) return;
    draw(now, dt);
    if (gap < 1500 && !Deep.keep) { slow = slow * .95 + gap * .05; if (slow > 30) { slow = 16; if (quality > .5) quality -= .25; else { console.info('This machine is slow, so the plain picture stays.'); off(); gl = undefined; near.classList.add('still'); } } }
  }
  function draw(now, dt = 16) {
    const w = innerWidth, h = innerHeight, dpr = Math.min(1.5, devicePixelRatio || 1) * quality, W2 = Math.round(w * dpr), H2 = Math.round(h * dpr);
    if (cv.width !== W2 || cv.height !== H2) { cv.width = W2; cv.height = H2; }
    lit = litTo.map((v, i) => Math.abs(v - (lit[i] ?? v)) < .004 ? v : ease(lit[i] ?? v, v, dt, 620)); draw.all = ease(draw.all ?? litTo.all, litTo.all, dt, 500);
    const j = poster.classList.contains('jolt') ? Math.sin(now / 18) * 6 : 0, on = new Float32Array(SCENES); on.set(lit.slice(0, SCENES));
    gl.viewport(0, 0, W2, H2); gl.uniform2f(at$.res, W2, H2); gl.uniform1f(at$.dpr, dpr); gl.uniform3f(at$.cam, cam.x - OX + j, cam.y - OY, cam.s);
    gl.uniform2f(at$.V, V.x, V.y); gl.uniform1f(at$.F, focus); gl.uniform1f(at$.T, now / 1000 % 6283);
    const [px, py] = toArt(ptr.x, ptr.y); gl.uniform2f(at$.ptr, px - OX, py - OY); gl.uniform1f(at$.hov, ptr.on * (mode === 'cover' ? .5 : 1));
    gl.uniform4f(at$.lens, ...lens.box); gl.uniform1f(at$.lift, lens.on); gl.uniform1fv(at$.on, on); gl.uniform1f(at$.all, draw.all > .996 ? 1 : draw.all);
    gl.uniform1f(at$.lod, Math.max(0, Math.log2(2 / (cam.s * dpr)))); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------- the pointer ---------- */
  let over = null, on = null;                                      // the thing in the drawing under the pointer; that, or a round button
  function point(e) {
    aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1; aim.t = performance.now(); aim.mouse = e.pointerType === 'mouse'; ptr.x = e.clientX; ptr.y = e.clientY; ptr.held = !!e.buttons;
    on = e.target.closest?.('.poster .spot,.pin'); const b = e.target.closest?.('.poster .spot'); if (b === over) return; over = b;
    // light the thing itself, unless an activity is drawing on top of it
    lens.to = b && !$('.work', poster) ? 1 : 0; if (!b) return;
    if (lens.to) { const x = parseFloat(b.style.left), y = parseFloat(b.style.top), a = parseFloat(b.style.width) / 2, d = parseFloat(b.style.height) / 2; lens.box = [x + a - OX, y + d - OY, a, d]; lens.on *= .3; }
    if (e.pointerType === 'mouse' && performance.now() - (point.t || 0) > 500) { point.t = performance.now(); Sound.play('leaf', .13); }
  }
  addEventListener('pointermove', point, { passive: true }); addEventListener('pointerdown', e => { ptr.down = true; point(e); }, { passive: true });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { ptr.down = ptr.held = false; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { aim.t = -1e9; ptr.held = false; });
  // with the keyboard, look towards the thing that has the focus
  stage.addEventListener('focusin', e => { const b = e.target, r = story?.rects[at]; if (!r || !b.matches('.poster .spot,.poster .pin') || !b.matches(':focus-visible')) return; aim.x = 0; aim.y = Math.max(-1, Math.min(1, (parseFloat(b.style.top) + (parseFloat(b.style.height) || 0) / 2 - r[1]) / r[3] * 2 - 1)); aim.t = Infinity; });
  stage.addEventListener('focusout', () => { if (aim.t === Infinity) aim.t = performance.now(); });
  addEventListener('resize', () => { const h = hung; if (h) { hung = ''; leaves(at); } });
  // run after the camera has moved, so that picture and buttons never come apart
  const after = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(step); };
  after();
  return { show(s) { watch.disconnect(); watch.observe(poster, { childList: true }); [...poster.children].forEach(sink); show(s); }, light, leaves, after, get on() { return shown === story; }, V, keep: false };
})();
