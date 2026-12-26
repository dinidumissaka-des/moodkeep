/* Sharing: a memory leaves this browser only when its teller says so.
   shared/<person>                 { memories: { <id>: words, layers, photo ids } }   (null once taken back)
   shared/<person>/sound/<id>-<n>  { b: base64 }                                      (the voice, in pieces)
   Everyone who can open the page reads; people write only under their own id; the page's owner can remove anything. */
const PIECE = 170 * 1024, MOST = 5 * 1024 * 1024;
const Share = { db: null, assets: null, me: null, owner: false, may: null, all: [], late: false };
const settle = p => Promise.resolve(p).catch(() => null);
const short = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';

/* Anything read back was written by someone else, so take only what fits. */
function trusted(person, id, m) {
  if (!m || typeof m !== 'object' || !/^m\d{6,}[a-z0-9]*$/.test(id) || !Array.isArray(m.moments)) return null;
  const moments = m.moments.slice(0, 12).filter(x => x && typeof x.text === 'string' && x.text.trim() && Object.hasOwn(LAYERS, x.layer))
    .map(x => ({ text: x.text.slice(0, 4000).trim(), layer: x.layer, at: Math.max(0, +x.at || 0), photo: /^[A-Za-z0-9_-]{8,80}$/.test(x.photo) ? '/_blob/' + x.photo : null }))
    .sort((a, b) => a.at - b.at);
  if (!moments.length) return null;
  const parts = Number.isInteger(m.sound?.parts) && m.sound.parts > 0 && m.sound.parts <= Math.ceil(MOST / PIECE) ? m.sound.parts : 0;
  return { id, person, title: short(m.title, 40) || 'A memory', place: short(m.place, 34), by: short(m.by, 40), when: +m.when || 0, length: Math.max(0, +m.length || 0), moments, parts,
    type: /^(audio|video)\/[\w.+-]+(;\s*codecs=[\w.,"-]+)?$/.test(m.sound?.type) ? m.sound.type : 'audio/webm', audio: null };
}

async function connect() {
  const get = window.claude?.use; if (!get) return;
  const [db, user] = await Promise.all([settle(get('db')), settle(get('user'))]);
  if (!db) return;
  settle(get('assets')).then(a => Share.assets = a);
  Share.db = db;
  if (user) { Share.me = await settle(user.id()); Share.owner = await settle(user.isOwner()) ?? false; Share.may = await settle(user.can('data.write')); }
  $('#canShare').hidden = !canShare();
  const timer = setTimeout(() => { Share.late = true; listShared(); }, 10000);
  db.collection('shared').onSnapshot(snap => {
    if (!snap.metadata.fromCache) { clearTimeout(timer); Share.late = false; }
    Share.all = snap.docs.flatMap(d => Object.entries(d.data()?.memories || {}).map(([id, m]) => trusted(d.id, id, m))).filter(Boolean).sort((a, b) => b.when - a.when);
    listShared(); listOwn(); followHash();
  }, () => { clearTimeout(timer); Share.late = true; listShared(); });
}
const canShare = () => !!(Share.db && Share.me && Share.may !== false);
const sharedAs = id => Share.all.find(m => m.id === id && m.person === Share.me);

/* ---------- on the cover ---------- */
function twice(label, sure, run) {
  const b = el('button', { className: 'soft', textContent: label, onclick: async () => {
    if (b.textContent === label) { b.textContent = sure; setTimeout(() => { if (!b.disabled) b.textContent = label; }, 4000); return; }
    b.disabled = true; b.textContent = 'Working…';
    try { await run(); } catch { b.disabled = false; b.textContent = 'Try again'; setTimeout(() => b.textContent = label, 3000); }
  } });
  return b;
}
function listShared() {
  const box = $('#others'); if (!box) return;
  const rows = Share.all.map(m => el('div', {},
    el('button', { className: 'soft', textContent: m.by ? `${m.title}, told by ${m.by}` : m.title, onclick: () => openShared(m) }),
    m.person === Share.me || Share.owner ? twice(m.person === Share.me ? 'Stop sharing' : 'Remove', 'Really?', () => unshare(m)) : null));
  box.replaceChildren(...(rows.length ? [el('b', { textContent: 'Shared memories' }), ...rows] : []), ...(Share.late ? [el('span', { textContent: 'Shared memories can’t be reached right now. This list may be out of date.' })] : []));
  if (mode === 'cover') glide(true);
}

/* ---------- watching ---------- */
let opening = null;
async function openShared(m) {
  opening = m.id;
  if (location.hash.slice(1) !== m.id) location.hash = m.id;
  studio.hidden = true;
  cover(toStory(m));
  $('#coverTitle').textContent = m.title;
  $('#coverText').textContent = [m.by && `Told by ${m.by}.`, m.place && `${m.place}.`, 'Listen, and the picture fills with colour.'].filter(Boolean).join(' ');
  $('#credit').textContent = 'Shared by someone who can open this page.';
  const go = $('#begin'); go.disabled = true; go.textContent = m.parts ? 'Fetching the voice…' : 'Fetching the photos…';
  const [sound] = await Promise.all([m.audio || (m.parts ? fetchSound(m).catch(() => null) : null), ...m.moments.map(async x => { if (x.photo && !await loads(x.photo)) x.photo = null; })]);
  if (opening !== m.id || mode !== 'cover') return;
  m.audio = sound; go.disabled = false; cover(toStory(m), true);
  if (sound) go.textContent = 'Begin with sound';
  else if (!m.parts) go.textContent = 'Begin';
  else { go.textContent = 'Begin without sound'; $('#credit').textContent = 'The voice could not be fetched, so this will play with captions only.'; }
}
const loads = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(true); i.onerror = () => ok(false); i.src = src; });   // some viewers may not be served a photo: a drawing stands in
async function fetchSound(m) {
  const out = [];
  for (let n = 0; n < m.parts; n += 4) {
    const some = await Promise.all(Array.from({ length: Math.min(4, m.parts - n) }, (_, k) => Share.db.doc(`shared/${m.person}/sound/${m.id}-${n + k}`).get()));
    for (const s of some) { if (!s.exists) throw 0; out.push(Uint8Array.from(atob(s.data().b), c => c.charCodeAt(0))); }
  }
  return new Blob(out, { type: m.type });
}
function followHash() {
  const id = location.hash.slice(1);
  if (!id || id === opening || !studio.hidden || mode !== 'cover') return;
  const s = STORIES.find(x => x.id === id && x !== SAMPLE); if (s) return openStory(s);
  const m = Share.all.find(x => x.id === id); if (m) openShared(m);
}
addEventListener('hashchange', followHash);

/* ---------- sharing ---------- */
const base64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = no; r.readAsDataURL(blob); });

function askToShare(m) {
  stop(); Sound.hush(); studio.hidden = false;
  const photos = m.moments.filter(x => x.photo).length, big = m.audio && m.audio.size > MOST;
  const what = [`the words of ${m.moments.length} ${m.moments.length === 1 ? 'moment' : 'moments'}`, m.audio && !big && `your voice (${clock(m.length)})`, photos && Share.assets && `${photos} ${photos === 1 ? 'photo' : 'photos'}`].filter(Boolean);
  const list = what.length > 1 ? what.slice(0, -1).join(', ') + ' and ' + what.at(-1) : what[0];
  const by = el('input', { type: 'text', id: 'shareBy', maxLength: 40, value: m.by || '' });
  const yes = el('button', { className: 'main', id: 'shareYes', textContent: 'Share it', onclick: async () => {
    yes.disabled = true; m.by = by.value.trim();
    try { await share(m, note); await settle(store('put', m)); shareDone(m); }
    catch (e) {
      yes.disabled = false;
      note(e?.code === 'quota_exceeded' || e?.code === 'quota_or_state' ? 'This page has no room left for shared memories. Its owner can remove some to make space.'
        : e?.code === 'invalid_argument' ? 'This page did not accept the memory. You may only be able to watch here. Ask its owner to let you contribute.'
        : 'It could not be shared just now. Nothing is lost, so please try again.');
    }
  } });
  shell(2, el('h2', { textContent: `Share “${m.title}”?` }),
    el('p', { textContent: `Everyone who can open this page will be able to see and hear ${list}. You can stop sharing whenever you like.` }),
    big ? el('p', { textContent: 'The recording is over 5 MB, so it will be shared with captions only. A shorter recording, or a smaller MP3, can be shared with its voice.' }) : null,
    photos && !Share.assets ? el('p', { textContent: 'You cannot add photos to this page, so drawings will stand in for them.' }) : null,
    el('label', {}, 'Your name, if you want it shown', by),
    el('p', { id: 'note', role: 'status' }),
    el('div', { className: 'row' }, yes, el('button', { className: 'soft', textContent: 'Keep it private', onclick: () => { studio.hidden = true; if (mode !== 'cover') { mode = 'away'; travel(stops()); } } })));
}
async function share(m, tell) {
  const { db, assets, me } = Share, sent = [], pieces = [];
  try {
    const moments = [];
    for (const x of m.moments) {
      let photo = null;
      if (x.photo && assets) { tell('Adding the photos…'); photo = (await assets.upload(x.photo, { type: 'image/jpeg' })).id; sent.push(photo); }
      moments.push({ text: x.text, layer: x.layer, at: x.at, photo });
    }
    let sound = null;
    if (m.audio && m.audio.size <= MOST) {
      const parts = Math.ceil(m.audio.size / PIECE);
      for (let n = 0; n < parts; n++) {
        tell(`Adding your voice, ${Math.round(100 * n / parts)}%`);
        const ref = db.doc(`shared/${me}/sound/${m.id}-${n}`); pieces.push(ref);
        await ref.set({ b: await base64(m.audio.slice(n * PIECE, (n + 1) * PIECE)) });
      }
      sound = { parts, type: m.audio.type || 'audio/mpeg' };
    }
    const mine = db.doc('shared/' + me), now = await mine.get(), entry = { [m.id]: { title: m.title, place: m.place, by: m.by, when: Date.now(), length: m.length, moments, sound } };
    if (now.exists) await mine.update({ memories: entry });
    else if (now.metadata.fromCache) throw { code: 'unavailable' };       // not sure yet, so never overwrite
    else await mine.set({ memories: entry });
  } catch (e) {                                                            // leave nothing half shared
    for (const r of pieces) await settle(r.delete());
    for (const id of sent) await settle(assets.delete(id));
    throw e;
  }
}
async function unshare(m) {
  await Share.db.doc('shared/' + m.person).update({ memories: { [m.id]: null } });
  for (let n = 0; n < m.parts; n++) await settle(Share.db.doc(`shared/${m.person}/sound/${m.id}-${n}`).delete());
  if (Share.assets) for (const x of m.moments) if (x.photo) await settle(Share.assets.delete(x.photo.slice(7)));
}
function shareDone(m) {
  location.hash = m.id; opening = m.id;
  shell(2, el('h2', { textContent: 'Your memory is on the wall' }),
    el('p', { textContent: `Anyone who opens this page and is signed in to Claude will find “${m.title}” under Shared memories.` }),
    el('p', { textContent: 'To send someone straight to it, open Share at the top of this page now and copy the link. People need access to the page itself, which its owner gives there.' }),
    el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Done', onclick: () => { studio.hidden = true; cover(); } })));
}
