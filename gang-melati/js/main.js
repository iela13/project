// Titik masuk: layar pembuka, masukan, penyimpanan, dan perulangan gambar.
const KEY = 'gang-melati-v1'; let playing = false, clockT = 0, hudT = 0, saveT = 0;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
function save() { if (!playing) return true; try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { return false; } }
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s?.v === 1 && s.ppl?.length ? s : null; } catch { return null; } }

// ---------- Layar pembuka ----------
let draft; const randLook = () => ({ skin: Math.floor(rnd(5)), hair: pick(Object.keys(HAIR)), hairc: pick(HAIRC), topc: pick(CLOTH), bot: pick(Object.keys(BOT)), botc: pick(CLOTH) });
function intro() {
  playing = false; if (B.on) exitBuild(); draft ||= { name: 'Sekar', trait: 'supel', look: { skin: 2, hair: 'cepol', hairc: '#1a1310', topc: '#e8356d', bot: 'sarung', botc: '#19a3a3' } };
  newGame(draft.look, draft.name, draft.trait); S.t = 16.6 * 60; S.ppl[0].x = 9; S.ppl[0].z = 12.2; for (const k in V.ppl) { V.root.remove(V.ppl[k].m.root); delete V.ppl[k]; } rebuildWorld(); document.body.classList.add('intro'); $('modal').hidden = true; introCam(); maker();
}
function introCam() { const n = innerWidth <= 760; V.off = n ? [0, .27] : [.17, 0]; V.tx = 9; V.tz = 12.2; V.ty = 1; V.yaw = .06; V.pitch = .3; V.dist = n ? 8.5 : 8.6; resize(); }
function maker() {
  const L = draft.look, sw = (k, a) => `<div class="row">${a.map((c, i) => { const v = k === 'skin' ? i : c; return `<button type="button" class="sw" data-k="${k}" data-v="${v}" aria-label="Warna ${i + 1}" aria-pressed="${L[k] === v}" style="background:${c}"></button>`; }).join('')}</div>`, ch = (k, o, v) => `<div class="row">${Object.entries(o).map(([i, l]) => `<button type="button" class="chip" data-k="${k}" data-v="${i}" aria-pressed="${v === i}">${l.l || l}</button>`).join('')}</div>`, old = load(), f = $('maker'), sc = f.scrollTop;
  f.innerHTML = `${old ? '<button type="button" class="alt" id="cont"></button>' : ''}<h2>Buat wargamu</h2><div><label for="nm">Nama</label><input id="nm" maxlength="16" autocomplete="off"></div>
  <div><span class="lb">Kulit</span>${sw('skin', SKIN)}</div><div><span class="lb">Rambut</span>${ch('hair', HAIR, L.hair)}</div><div><span class="lb">Warna rambut atau kerudung</span>${sw('hairc', HAIRC)}</div><div><span class="lb">Baju</span>${sw('topc', CLOTH)}</div><div><span class="lb">Bawahan</span>${ch('bot', BOT, L.bot)}<div style="height:7px"></div>${sw('botc', CLOTH)}</div>
  <div><span class="lb">Sifat</span>${ch('trait', TRAITS, draft.trait)}<small>${TRAITS[draft.trait].d}</small></div><div class="end"><button type="button" class="alt" id="dice">${ic('dice')}Acak</button><button class="go">Mulai hidup</button></div>`;
  $('nm').value = draft.name; $('nm').oninput = e => { draft.name = e.target.value; }; f.scrollTop = sc; if (old) { $('cont').textContent = `Lanjutkan bersama ${old.ppl.find(p => p.fam)?.name}, hari ke-${Math.floor(old.t / 1440) + 1}`; $('cont').onclick = () => { S = old; play(); }; }
  $('dice').onclick = () => { draft.look = randLook(); draft.trait = pick(Object.keys(TRAITS)); apply(); }; const apply = () => { S.ppl[0].look = { ...draft.look }; maker(); };
  f.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const { k, v } = b.dataset; if (k === 'trait') draft.trait = v; else draft.look[k] = k === 'skin' ? +v : v; apply(); };
  f.onsubmit = e => { e.preventDefault(); const go = () => { newGame({ ...draft.look }, draft.name.trim() || 'Warga', draft.trait); play(); UI.toast('Selamat datang! Ketuk barang di rumah untuk mulai', 'home'); spawn(NPCS[0], true); }; if (load()) UI.ask('Mulai hidup baru?', 'Permainan yang tersimpan akan digantikan.', [['Mulai baru', go], ['Batal', () => { }]]); else go(); };
}
function play() { playing = true; snd.start(); for (const k in V.ppl) { V.root.remove(V.ppl[k].m.root); delete V.ppl[k]; } if (S.speed === 0) S.speed = 1; rebuildWorld(); document.body.classList.remove('intro'); const n = innerWidth <= 760; V.off = n ? [0, .1] : [0, .04]; V.ty = 0; V.tx = 8.5; V.tz = 7.3; V.yaw = .62; V.pitch = .76; V.dist = n ? 31 : 27; resize(); hud(true); save(); }

// ---------- Orang di layar ----------
const seen = {};
function drawPeople(dt, now) {
  for (const id in V.ppl) if (!P(id)) { V.root.remove(V.ppl[id].m.root); V.ppl[id].tag.remove(); delete V.ppl[id]; }
  for (const p of S.ppl) {
    const key = JSON.stringify(p.look); let v = V.ppl[p.id]; if (!v || v.key !== key) { if (v) { V.root.remove(v.m.root); v.tag.remove(); } const tag = document.createElement('div'); tag.className = 'tag'; tag.innerHTML = '<div><em></em></div>'; $('over').append(tag); v = V.ppl[p.id] = { m: makePerson(p.look), key, x: v?.x ?? p.x, y: 0, z: v?.z ?? p.z, f: v?.f ?? p.face, t: rnd(9), tag }; v.m.root.userData.pid = p.id; V.root.add(v.m.root); }
    const c = p.cur, doing = c?.phase === 'do', walk = !doing && p.path.length > 0 && S.speed > 0; let pose = doing ? c.pose : walk ? 'walk' : playing ? 'idle' : 'wave'; const k = Math.min(1, dt * (S.speed > 2 ? 22 : 13));
    const gap = Math.hypot(p.x - v.x, p.z - v.z); if (gap > 5) { v.x = p.x; v.z = p.z; } v.x += (p.x - v.x) * k; v.z += (p.z - v.z) * k; v.y += ((doing && p.y || 0) + (pose === 'lie' ? .14 : 0) - v.y) * k; let df = (p.face - v.f) % (Math.PI * 2); if (df > Math.PI) df -= Math.PI * 2; if (df < -Math.PI) df += Math.PI * 2; v.f += df * Math.min(1, dt * 11);
    v.t += dt * (S.speed > 1 ? 1.6 : S.speed ? 1 : playing ? 0 : 1); v.m.sit = doing && c.sit; const talk = doing && (c.pose === 'talk') && Math.sin(v.t * 1.1 + (c.q.p === p.id ? 3.14 : 0)) > 0; let z = 0; if (pose === 'swing') z = Math.sin(v.t * 2) * .3;
    v.m.root.position.set(v.x + Math.sin(v.f) * z, v.y, v.z + Math.cos(v.f) * z); v.m.root.rotation.y = v.f; v.m.root.visible = !p.away; animate(v.m, pose === 'talk' && !talk ? 'idle' : pose, v.t, talk);
    if (doing && c.place && pose === 'swing') { const s = V.obj[c.place]?.userData.swing; if (s) s.rotation.x = -Math.sin(v.t * 2) * .2; }
    const lo = p.fam && Object.keys(NEEDS).reduce((a, b) => p.need[a] < p.need[b] ? a : b), warn = p.fam && p.need[lo] < 18 && !(doing && ACTS[c.q.a]?.n?.[lo] > 0), icn = doing && !(c.with && c.q.p === p.id && !talk) ? (c.q.s ? (talk || !c.with ? SOCIAL[c.q.s].ic : '') : ACTS[c.q.a].ic) : '', show = playing && !p.away && !B.on, d = v.tag;
    d.style.display = show ? '' : 'none'; if (show) { const [x, y] = screen(v.x, pose === 'lie' ? 1.2 : 2.05 + v.y - (v.m.sit || pose === 'sit' ? .5 : 0), v.z); d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; put(d.firstChild, `${warn ? `<i class="warn">${ic(NEEDS[lo].ic)}</i>` : icn ? `<i>${ic(icn)}</i>` : ''}<em>${esc(p.name)}</em>`); }
  }
  const p = me(), v = p && V.ppl[p.id]; V.ring.visible = playing && !!v && !p.away && !B.on; if (V.ring.visible) { V.ring.position.set(v.x, .02 + (p.cur?.phase === 'do' && p.y ? p.y * .2 : 0), v.z); if (!calm) V.ring.rotation.y += dt * .7; V.ringM.color.set(moodCol(mood(p))); }
  const c = S.cat; if (c && !V.cat) { V.cat = makeCat(); V.cat.userData.cat = 1; V.cat.position.set(c.x, 0, c.z); V.root.add(V.cat); } if (!c && V.cat) { V.root.remove(V.cat); V.cat = null; } if (c) { const g = V.cat, mv = c.path.length && c.wait <= 0 && S.speed; g.position.x += (c.x - g.position.x) * Math.min(1, dt * 12); g.position.z += (c.z - g.position.z) * Math.min(1, dt * 12); g.rotation.y = c.face; g.userData.L.forEach((l, i) => { l.rotation.x = mv ? Math.sin(now * .012 + (i % 3 ? 3 : 0)) * .6 : 0; }); g.userData.t.rotation.z = Math.sin(now * .003) * .4; }
  for (const o of S.objs) { const f = V.obj[o.id]?.userData.fish; if (f && S.speed) f.rotation.y += dt * .5; }
}
// ---------- Masukan ----------
function bindInput(cv) {
  const pts = new Map(); let drag = null, pinch = null;
  const pan = (dx, dy) => { const k = V.dist / innerHeight * .62, c = Math.cos(V.yaw), s = Math.sin(V.yaw), y = dy / Math.sin(V.pitch); V.tx = clamp(V.tx - (dx * c + y * s) * k, -4, 22); V.tz = clamp(V.tz - (-dx * s + y * c) * k, -3, 19); };
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => { snd.start(); closeMenu(); if (!playing) return; try { cv.setPointerCapture(e.pointerId); } catch { } pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), an: Math.atan2(b[1] - a[1], b[0] - a[0]), dist: V.dist, yaw: V.yaw, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; drag = null; return; }
    drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, rot: e.button === 2 || e.button === 1 || e.ctrlKey, moved: false, touch: e.pointerType !== 'mouse' }; if (B.on && !drag.rot) { if (B.tool !== 'item') { B.did = new Set(); B.snapd = false; drag.paint = true; if (!drag.touch) paint(groundAt(e.clientX, e.clientY)); } else if ((B.item || B.move) && drag.touch) { drag.ghost = true; ghost(groundAt(e.clientX, e.clientY)); } } });
  cv.addEventListener('pointermove', e => { if (!playing) return; if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && pts.size > 1) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; V.dist = clamp(pinch.dist * pinch.d / Math.max(20, d), 8, 48); V.yaw = pinch.yaw + (an - pinch.an); pan(x - pinch.x, y - pinch.y); pinch.x = x; pinch.y = y; return; }
    if (!drag) { if (B.on && (B.item || B.move)) ghost(groundAt(e.clientX, e.clientY)); else if (e.pointerType === 'mouse') { const n = performance.now(); if (n - (seen.t || 0) > 90) { seen.t = n; cv.style.cursor = hitAt(e.clientX, e.clientY, B.on) ? 'pointer' : 'default'; } } return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > (drag.touch ? 10 : 5)) drag.moved = true; if (!drag.moved) return; drag.x = e.clientX; drag.y = e.clientY;
    if (drag.paint) paint(groundAt(e.clientX, e.clientY)); else if (drag.ghost) ghost(groundAt(e.clientX, e.clientY)); else if (drag.rot) { V.yaw -= dx * .007; V.pitch = clamp(V.pitch + dy * .005, .35, 1.35); } else pan(dx, dy); });
  const up = e => { pts.delete(e.pointerId); if (pinch) { if (pts.size === 0) pinch = null; drag = null; return; } const d = drag; drag = null; if (!d || e.type === 'pointercancel') return;
    if (d.paint) { if (d.touch && !d.moved) paint(groundAt(d.sx, d.sy)); drawBuild(); return; } if (d.rot || d.moved && !d.ghost) return; const x = e.clientX, y = e.clientY;
    if (B.on) { if (B.item || B.move) { ghost(groundAt(x, y)); placeNow(); } else { const h = hitAt(x, y, true); B.sel = h?.o?.id || null; drawBuild(); } return; }
    const h = hitAt(x, y); if (h?.p) return menuPerson(h.p, x, y); if (h?.cat) return openMenu(x, y, 'Kucing oranye', 'Suka tidur di teras', [{ l: 'Elus kucing', ic: 'heart', f: () => order({ a: 'elus' }) }]); if (h?.o) return menuObj(h.o, x, y); const g = groundAt(x, y); if (g) { const a = Math.floor(g.x), b = Math.floor(g.z); if (okT(a, b)) order({ a: 'jalan', x: a, z: b }); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); if (playing) V.dist = clamp(V.dist * (1 + clamp(e.deltaY, -120, 120) * .0012), 8, 48); }, { passive: false });
  addEventListener('keydown', e => { if (!playing || e.target.matches('input') || e.metaKey || e.ctrlKey) return; const k = e.key.toLowerCase(); if (k === 'escape') { closeMenu(); if (B.on) { if (B.item || B.move) { cancelGhost(); drawBuild(); } else exitBuild(); } } if (!$('modal').hidden) return; if (k === ' ' && !B.on && !e.target.matches('button')) { e.preventDefault(); S.speed = S.speed ? 0 : 1; hud(); } if ('123'.includes(k) && !B.on) { S.speed = +k; hud(); } if (k === 'b') B.on ? exitBuild() : enterBuild(); if (k === 'r' && B.on) objAct('rot'); if (k === 'q') V.yaw -= Math.PI / 4; if (k === 'e') V.yaw += Math.PI / 4; const m = { arrowup: [0, 40], arrowdown: [0, -40], arrowleft: [40, 0], arrowright: [-40, 0] }[k]; if (m && e.target === document.body) pan(...m); });
}
// ---------- Perulangan ----------
let last = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
  if (playing && S.speed && !B.on && $('modal').hidden) { let m = dt * [0, 1, 3, 10][S.speed] * (S.speed > 1 && quick() ? 5 : 1); while (m > 0) { step(Math.min(.25, m)); m -= .25; } if ((saveT += dt) > 15) { saveT = 0; save(); } }
  if (!playing && !calm) V.yaw = .06 + Math.sin(now * .00025) * .1; camera(dt); buildWalls(); drawPeople(dt, now); if ((clockT += dt) > .12) { clockT = 0; light(hour()); snd.tick(); } if ((hudT += dt) > .25) { hudT = 0; hud(); }
  V.rain.visible = S.rain > 0; if (V.rain.visible) { const a = V.rain.geometry.attributes.position, v = a.array; for (let i = 1; i < v.length; i += 6) { v[i] -= dt * 17; v[i + 3] -= dt * 17; if (v[i] < 0) { v[i] += 16; v[i + 3] += 16; } } a.needsUpdate = true; }
  V.ren.render(V.scene, V.cam);
}
function boot(d) {
  try { initWorld($('c')); } catch { $('maker').innerHTML = '<h2>3D belum aktif</h2><p style="text-shadow:none">Peramban ini tidak menyediakan WebGL. Aktifkan akselerasi perangkat keras atau buka lewat peramban lain.</p>'; return; }
  bindHud(); bindBuild(); bindInput($('c')); addEventListener('resize', () => playing ? resize() : introCam()); addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  if (d?.draft) draft = d.draft; intro(); if (d?.S?.v === 1) { S = d.S; play(); } light(hour()); requestAnimationFrame(frame);
}
{ const h = window.claude?.hot; h?.snapshot?.(() => ({ S: playing ? S : null, draft })); h?.ready ? h.ready(boot) : boot(h?.data ?? {}); }
