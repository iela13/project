// Aturan simulasi: waktu, kebutuhan, pencarian jalan, aksi, relasi, kerja, dan peristiwa. Waktu dihitung dalam menit.
const uid = () => 'x' + Math.random().toString(36).slice(2, 9);
const rp = v => 'Rp' + Math.round(v * 1000).toLocaleString('id-ID');
const day = () => Math.floor(S.t / 1440), hour = () => (S.t % 1440) / 60;
const P = id => S.ppl.find(p => p.id === id), O = id => S.objs.find(o => o.id === id);
const me = () => P(S.sel), family = () => S.ppl.filter(p => p.fam);
let UI = { toast() { }, sfx() { }, refresh() { }, ask() { }, float() { } };

function newGame(look, name, trait) {
  const o = (i, x, z, r = 0, c = 0) => ({ id: uid(), i, x, z, r, c });
  S = { v: 1, t: 7 * 60, money: 1500, objs: [], walls: {}, floors: {}, ppl: [], rel: {}, goals: GOALS.slice(0, 3).map(g => g[0]), done: {}, bills: 0, late: 0, power: true, rain: 0, black: 0, cat: null, auto: true, sel: 'p1', speed: 1, ev: {} };
  const W = (k, t = 1, c = 0) => S.walls[k] = { t, c };
  for (let x = 3; x < 14; x++) { W(`h:${x}:2`); W(`h:${x}:10`); } for (let z = 2; z < 10; z++) { W(`v:3:${z}`); W(`v:14:${z}`); }
  for (let x = 3; x < 9; x++) W(`h:${x}:6`, 1, x > 6 ? 1 : 2); for (let z = 2; z < 6; z++) { W(`v:7:${z}`, 1, 1); W(`v:9:${z}`, 1, 1); }
  for (const k of ['h:8:10', 'h:5:6', 'h:8:6']) S.walls[k].t = 2; for (const k of ['h:4:10', 'h:11:10', 'h:12:10', 'h:5:2', 'h:11:2', 'v:3:8', 'v:14:4', 'v:14:7', 'v:3:4', 'h:8:2']) S.walls[k].t = 3;
  for (let x = 3; x < 14; x++) for (let z = 2; z < 10; z++) S.floors[x + ':' + z] = z > 5 ? 'tegel' : x < 7 ? 'kayu' : x < 9 ? 'putih' : 'teraso';
  for (let x = 6; x < 12; x++) for (let z = 10; z < 12; z++) S.floors[x + ':' + z] = 'bata'; for (const z of [12, 13]) for (const x of [8, 9]) S.floors[x + ':' + z] = 'batu';
  S.objs = [o('kasur', 3, 2, 0, 1), o('lampu', 4, 2, 0, 5), o('lemari', 6, 2, 0, 2), o('bak', 7, 2, 0, 1), o('toilet', 8, 2), o('wastafel', 7, 4, 1, 1), o('kulkas', 9, 2, 0, 5), o('kompor', 10, 2, 0, 0), o('bakcuci', 11, 2, 0, 1), o('konter', 12, 2, 0, 1), o('meja', 11, 4, 0, 0), o('kursi', 11, 5, 2, 0), o('kursi', 12, 5, 2, 0),
  o('karpet', 4, 7, 0, 0), o('tv', 3, 7, 1, 2), o('sofa', 6, 7, 3, 1), o('buku', 9, 6, 0, 0), o('tanaman', 13, 9, 0, 2), o('lampu', 3, 9, 0, 2), o('lukisan', 4, 6, 0, 0), o('rotan', 6, 10, 0, 0), o('melati', 5, 12), o('melati', 11, 12), o('pisang', 1, 11), o('pisang', 16, 1), o('petak', 15, 6, 3), o('lampion', 7, 12, 0, 1), o('tanaman', 11, 10, 0, 0)];
  S.objs.find(q => q.i === 'petak').s = { plant: 1, grow: .3, wet: 300 };
  S.ppl.push(mkPerson({ id: 'p1', name, look, trait, fam: true, x: 8.5, z: 11.5 }));
}
const mkPerson = o => ({ need: { lapar: 72, tenaga: 90, toilet: 75, bersih: 80, hibur: 60, sosial: 50 }, skill: { masak: 0, logika: 0, kreatif: 0, bugar: 0, karisma: 0 }, job: null, buffs: [], queue: [], cur: null, path: [], face: 0, idle: 0, ...o });
const rel = (a, b) => S.rel[[a, b].sort().join('|')] ||= { f: 0, r: 0, s: '' };
const lvl = (p, k) => Math.min(10, Math.floor(p.skill[k]));

// ---------- Jalur ----------
let occ = new Set();
function calcOcc() { occ = new Set(); for (const o of S.objs) if (!ITEMS[o.i].flat) { const [w, d] = dims(o); for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) occ.add(o.x + i + ':' + (o.z + j)); } }
const okT = (x, z) => x >= 0 && z >= 0 && x < LOT.W && z < LOT.H ? !occ.has(x + ':' + z) : z >= LOT.H && z < LOT.H + 3 && x >= -9 && x < LOT.W + 9;
const solid = k => S.walls[k] && S.walls[k].t !== 2;
function wallBetween(ax, az, bx, bz) { if (Math.min(az, bz) === LOT.H - 1 && Math.max(az, bz) === LOT.H && !LOT.gate.includes(ax)) return true; return ax !== bx ? solid(`v:${Math.max(ax, bx)}:${az}`) : solid(`h:${ax}:${Math.max(az, bz)}`); }
function flood(p) { // Dijkstra dari posisi warga ke semua petak
  const sx = Math.floor(p.x), sz = Math.floor(p.z), D = { [sx + ':' + sz]: 0 }, prev = {}, bk = [[[sx, sz]]];
  const st = (ax, az, bx, bz) => okT(bx, bz) && !wallBetween(ax, az, bx, bz);
  for (let c = 0; c < bk.length; c++) for (const [x, z] of bk[c] || []) {
    if (D[x + ':' + z] !== c) continue;
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { if (!i && !j) continue; const a = x + i, b = z + j; if (i && j ? !(st(x, z, a, z) && st(a, z, a, b) && st(x, z, x, b) && st(x, b, a, b)) : !st(x, z, a, b)) continue; const n = c + (i && j ? 7 : 5), k = a + ':' + b; if (D[k] === undefined || n < D[k]) { D[k] = n; prev[k] = [x, z]; (bk[n] ||= []).push([a, b]); } }
  }
  return { D, path(x, z) { if (D[x + ':' + z] === undefined) return null; const r = []; let q = [x, z]; while (q) { r.unshift(q); q = prev[q[0] + ':' + q[1]]; } return r.slice(1); } };
}
function near(o) { // petak berdiri di sekitar barang; yang di depan diutamakan
  const [w, d] = dims(o), f = RD[o.r], r = []; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) for (const [a, b] of RD) { const x = o.x + i, z = o.z + j, X = x + a, Z = z + b; if (X >= o.x && X < o.x + w && Z >= o.z && Z < o.z + d) continue; if (okT(X, Z) && !wallBetween(x, z, X, Z)) r.push({ x: X, z: Z, front: a === f[0] && b === f[1] }); }
  if (ITEMS[o.i].on) r.unshift({ x: o.x, z: o.z, front: true }); return r;
}
const best = (fl, ts) => { let b = null, bs = 1e9; for (const t of ts) { const d = fl.D[t.x + ':' + t.z]; if (d === undefined) continue; const s = d + (t.front ? 0 : 14); if (s < bs) { bs = s; b = t; } } return b && { ...b, cost: bs }; };
const taken = (o, i, p) => S.ppl.some(q => q !== p && q.cur && q.cur.place === o.id && q.cur.slot === i);
const freeSlot = (o, p) => { const s = ITEMS[o.i].slots; if (!s) return taken(o, 0, p) ? -1 : 0; for (let i = 0; i < s.length; i++) if (!taken(o, i, p)) return i; return -1; };
function findSeat(fl, p, o, max) { let b = null; for (const s of S.objs) { if (!ITEMS[s.i].seat) continue; const i = freeSlot(s, p); if (i < 0) continue; const [ax, az] = center(s); if (o) { const [bx, bz] = center(o); if (Math.hypot(ax - bx, az - bz) > max || indoor.has(s.x + ':' + s.z) !== indoor.has(o.x + ':' + o.z)) continue; } const t = best(fl, near(s)); if (!t) continue; const f = RD[s.r], c = o && center(o), k = t.cost + (c && f[0] * (c[0] - ax) + f[1] * (c[1] - az) < 0 ? 40 : 0); if (!b || k < b.k) b = { o: s, i, t, k }; } return b; }

// ---------- Memulai dan mengakhiri aksi ----------
const actName = q => q.s ? SOCIAL[q.s].l + ' dengan ' + (P(q.p)?.name || '…') : ACTS[q.a].l;
function blocked(p, a, o) { // null bila boleh, atau alasan
  const A = ACTS[a], I = o && ITEMS[o.i]; if (A.cost && S.money < A.cost) return 'Uang kurang'; if (I?.elec && (!S.power || S.black > 0)) return S.power ? 'Sedang mati lampu' : 'Listrik diputus';
  if (A.req && lvl(p, A.req[0]) < A.req[1]) return `${SKILLS[A.req[0]]} tingkat ${A.req[1]}`; if (a === 'tidur' && p.need.tenaga > 92 || a === 'tidurn' && p.need.tenaga > 92) return 'Belum mengantuk'; if (A.until && !A.sleep && p.need[A.until] > 97) return 'Belum perlu';
  if (A.plot) { const s = o.s || {}; if (A.plot === 'tanam' && s.plant) return 'Sudah ditanami'; if (A.plot === 'siram' && (!s.plant || s.wet > 700)) return s.plant ? 'Masih basah' : 'Belum ditanami'; if (A.plot === 'panen' && !(s.grow >= 1)) return s.plant ? `Tumbuh ${Math.floor((s.grow || 0) * 100)}%` : 'Belum ditanami'; }
  if (A.pose === 'sit' && !A.watch || A.pose === 'lie') { if (freeSlot(o, p) < 0) return 'Sedang dipakai'; } return null;
}
function begin(p, q) {
  const fl = flood(p), fail = m => { if (p.fam && !q.auto) UI.toast(p.name + ': ' + m, 'x'); p.cur = null; return false; }; p.idle = 0;
  if (q.s) { const b = P(q.p); if (!b || b.away) return fail('orangnya sudah pergi'); p.cur = { q, phase: 'go', t: 0, dur: 14, pose: 'talk' }; return chase(p, fl) || fail('tidak ada jalan ke sana'); }
  const A = ACTS[q.a]; let t, c = { q, phase: 'go', t: 0, dur: A.dur, pose: A.pose };
  if (q.a === 'jalan') { t = { x: q.x, z: q.z }; } else if (q.a === 'pingsan') { c.phase = 'do'; p.cur = c; p.path = []; return true; }
  else if (q.a === 'kerja' || q.a === 'pulang') t = { x: q.a === 'kerja' ? LOT.W + 8 : -9, z: LOT.H + 1 };
  else if (A.cat) { p.cur = c; return S.cat && chase(p, fl) || fail('kucingnya pergi'); }
  else if (q.a === 'makan') { const s = findSeat(fl, p, null, 99); c.meal = q.meal; if (s && s.t.cost < 90) { Object.assign(c, { place: s.o.id, slot: s.i, pose: 'eat', sit: true }); t = s.t; } else { c.phase = 'do'; p.cur = c; p.path = []; return true; } }
  else {
    const o = O(q.o); if (!o) return fail('barangnya sudah tidak ada'); const no = blocked(p, q.a, o); if (no) return fail(no); c.obj = o.id;
    if (A.watch) { const s = findSeat(fl, p, o, 7); if (s) { c.place = s.o.id; c.slot = s.i; t = s.t; } else { t = best(fl, near(o)); c.pose = 'idle'; } }
    else { const i = freeSlot(o, p); if (i < 0) return fail(ITEMS[o.i].l + ' sedang dipakai'); c.place = o.id; c.slot = i; if (!ITEMS[o.i].slots) c.stand = true; t = best(fl, near(o)); }
  }
  const path = t && fl.path(t.x, t.z); if (!path) return fail('tidak ada jalan ke sana'); p.path = path; c.tile = [t.x, t.z]; p.cur = c; return true;
}
function chase(p, fl = flood(p)) { const q = p.cur.q, b = q.s ? P(q.p) : S.cat, x = Math.floor(b.x), z = Math.floor(b.z), o = b.cur?.phase === 'do' && O(b.cur.place), ts = o ? near(o) : []; for (const [a, c] of RD) if (okT(x + a, z + c) && !wallBetween(x, z, x + a, z + c)) ts.push({ x: x + a, z: z + c }); const full = t => t.x === x && t.z === z || S.ppl.some(k => k !== p && !k.away && Math.floor(k.x) === t.x && Math.floor(k.z) === t.z), t = best(fl, ts.filter(t => !full(t))); if (!t) return false; p.path = fl.path(t.x, t.z); p.cur.tile = [t.x, t.z]; p.cur.bx = x; p.cur.bz = z; return true; }
function abort(p) { const c = p.cur; if (!c) return; if (c.with) { const b = P(c.with); if (b?.cur?.with === p.id) release(b); } release(p); }
function release(p) { const c = p.cur; if (c?.tile && c.phase === 'do' && !p.away) { p.x = c.tile[0] + .5; p.z = c.tile[1] + .5; } p.y = 0; p.cur = null; p.path = []; }
function arrive(p) {
  const c = p.cur, q = c.q; c.phase = 'do'; c.t = 0;
  if (q.s) {
    const b = P(q.p), busy = b.cur && (b.cur.with || ACTS[b.cur.q.a]?.sleep || (b.fam && !b.cur.q.auto && !b.cur.q.s) || b.cur.q.a === 'kerja' || b.cur.q.a === 'pulang'); if (busy) { if (p.fam && !q.auto) UI.toast(`${b.name} sedang sibuk`, 'chat'); return release(p); }
    const seated = b.cur?.phase === 'do' && b.cur.place && !b.cur.stand; if (!seated) { if (b.cur) abort(b); b.path = []; b.cur = { q, with: p.id, phase: 'do', t: 0, dur: 99, pose: 'talk', tile: [Math.floor(b.x), Math.floor(b.z)] }; b.face = Math.atan2(p.x - b.x, p.z - b.z); } else c.soft = true; c.with = b.id; if (Math.hypot(b.x - p.x, b.z - p.z) < .8) { const x = Math.floor(p.x), z = Math.floor(p.z), n = RD.find(([i, j]) => okT(x + i, z + j) && !wallBetween(x, z, x + i, z + j)); if (n) { p.x = x + n[0] + .5; p.z = z + n[1] + .5; c.tile = [x + n[0], z + n[1]]; if (b.cur?.with === p.id) b.face = Math.atan2(p.x - b.x, p.z - b.z); } } p.face = Math.atan2(b.x - p.x, b.z - p.z); return;
  }
  const A = ACTS[q.a]; if (q.a === 'jalan') return release(p);
  if (q.a === 'pulang') { S.ppl.splice(S.ppl.indexOf(p), 1); return; }
  if (q.a === 'kerja') { p.away = true; c.dur = Math.max(30, (JOBS[p.job.id].to - hour()) * 60); return; }
  if (A.cat) { p.face = Math.atan2(S.cat.x - p.x, S.cat.z - p.z); S.cat.path = []; S.cat.wait = 14; return; }
  const o = O(c.obj) || O(c.place); if (!o) return release(p); const s = c.place && !c.stand && O(c.place);
  if (c.obj) { const no = blocked(p, q.a, o); if (no && no !== 'Sedang dipakai') { release(p); return; } if (A.cost) { S.money -= A.cost; UI.float(p, '-' + rp(A.cost)); } }
  if (s) { const [lx, lz, y] = ITEMS[s.i].slots[c.slot]; [p.x, p.z] = local(s, lx, lz); p.y = y; p.face = s.r * Math.PI / 2; }
  else { const [cx, cz] = center(o); if (ITEMS[o.i].on) { p.x = cx; p.z = cz; p.face = o.r * Math.PI / 2; } else { const f = RD[o.r]; p.face = near(o).some(t => t.front && t.x === c.tile[0] && t.z === c.tile[1]) ? Math.atan2(-f[0], -f[1]) : Math.atan2(cx - p.x, cz - p.z); } }
}
function buff(p, l, v, h) { p.buffs = p.buffs.filter(b => b.l !== l); p.buffs.push({ l, v, u: S.t + h * 60 }); }
function gainSkill(p, k, m) { const a = lvl(p, k); if (a >= 10) return; p.skill[k] += m / (70 + 45 * a) * (p.trait === 'rajin' ? 1.3 : 1) * (mood(p) > 60 ? 1.15 : 1); if (lvl(p, k) > a && p.fam) { UI.toast(`${SKILLS[k]} ${p.name} naik ke tingkat ${a + 1}`, 'star'); UI.sfx('up'); if (a + 1 >= 3) goal('skill3'); if (a + 1 >= 8) goal('skill8'); } }
function finish(p) {
  const c = p.cur, q = c.q, A = ACTS[q.a];
  if (q.s) { const b = P(c.with); social(p, b, q.s); if (b?.cur?.with === p.id) release(b); return release(p); }
  if (q.a === 'kerja') { p.away = false; p.x = LOT.W + 8.5; p.z = LOT.H + 1.5; p.cur = null; workDone(p); begin(p, { a: 'jalan', x: 9, z: LOT.H - 1, auto: 1 }); return; }
  const o = O(c.obj); release(p);
  if (A.meal) { const l = lvl(p, 'masak'), burnt = Math.random() < .22 - l * .06; if (burnt) UI.toast('Masakannya agak gosong, tapi masih bisa dimakan', 'bowl'); if (p.fam) goal('masak1'); p.queue.unshift({ a: 'makan', meal: (A.meal + l * 5) * (burnt ? .6 : 1), auto: 1 }); if (l >= 3) buff(p, 'Masakan lezat', 6, 5); }
  if (A.earn === 'lepas') earn(p, 45 + lvl(p, 'logika') * 22); if (A.earn === 'lukis') { earn(p, Math.round((55 + lvl(p, 'kreatif') * 38) * rnd(1.35, .75) * (p.trait === 'seniman' ? 1.35 : 1))); goal('lukis'); }
  if (q.a === 'ganti') { p.look.topc = CLOTH[(CLOTH.indexOf(p.look.topc) + 1) % CLOTH.length]; p.skin2 = uid(); buff(p, 'Baju rapi', 4, 4); UI.refresh(); }
  if (A.plot && o) { o.s ||= {}; if (A.plot === 'tanam') o.s = { plant: 1, grow: 0, wet: 0 }; if (A.plot === 'siram') o.s.wet = 900; if (A.plot === 'panen') { o.s = {}; earn(p, 130); goal('cabai'); } putObj(o); }
  if (A.sleep && q.a !== 'pingsan') buff(p, 'Tidur nyenyak', 6, 6); if (q.a === 'pingsan') buff(p, 'Pegal tidur di lantai', -10, 5); if (A.cat) buff(p, 'Bulu kucing yang lembut', 5, 3);
}
function earn(p, v) { S.money += v; UI.float(p, '+' + rp(v)); UI.sfx('coin'); if (S.money >= 10000) goal('kaya'); }
function goal(id) { if (S.done[id]) return; const g = GOALS.find(g => g[0] === id); S.done[id] = 1; if (S.goals.includes(id)) { S.money += g[2]; UI.toast(`Keinginan tercapai: ${g[1]} (+${rp(g[2])})`, 'star'); UI.sfx('up'); } S.goals = S.goals.filter(x => x !== id); for (const [x] of GOALS) if (S.goals.length < 3 && !S.done[x] && !S.goals.includes(x)) S.goals.push(x); UI.refresh(); }

// ---------- Suasana hati dan relasi ----------
function comfort(p) { let v = 0; for (const o of S.objs) { const d = ITEMS[o.i].deco; if (d && Math.hypot(o.x - p.x, o.z - p.z) < 5) v += d; } return Math.min(12, v); }
function mood(p) { let m = 0; for (const k in NEEDS) { const v = p.need[k]; m += v < 25 ? v - 25 + v : v; } m = m / 6 + (p.away ? 5 : comfort(p)) + p.buffs.reduce((a, b) => a + b.v, 0); return clamp(m, 0, 100); }
const moodName = m => m > 80 ? 'Bahagia' : m > 62 ? 'Senang' : m > 42 ? 'Biasa saja' : m > 24 ? 'Murung' : 'Kacau';
const moodCol = m => m > 80 ? '#ffd84a' : m > 62 ? '#fffbe8' : m > 42 ? '#bfe6ee' : m > 24 ? '#f2a35e' : '#e8356d';
function socialList(p, b) { return Object.entries(SOCIAL).filter(([, s]) => !(s.rom && (p.rom === false || b.rom === false)) && !(s.guestOnly && b.fam)).map(([id, s]) => { const n = s.need?.(rel(p.id, b.id)); return { id, l: s.l, ic: s.ic, no: s.move && family().length >= 4 ? 'Rumah sudah penuh' : typeof n === 'string' ? n : null }; }); }
function social(p, b, id) {
  if (!b) return; const s = SOCIAL[id], r = rel(p.id, b.id), a = p.fam ? p : b, ch = s.easy ? 1 : clamp(.5 + r.f / 220 + (s.rom ? r.r / 200 : 0) + lvl(p, 'karisma') * .04 + (mood(p) - 50) / 300, .15, .95), ok = Math.random() < ch, n = ok ? 0 : 1;
  const mul = ok && (p.trait === 'supel' || b.trait === 'supel') ? 1.35 : 1; r.f = clamp(r.f + s.f[n] * mul, -100, 100); if (s.r) r.r = clamp(r.r + s.r[n] * mul, 0, 100);
  for (const q of [p, b]) { q.need.sosial = clamp(q.need.sosial + (ok ? 22 : 8), 0, 100); q.need.hibur = clamp(q.need.hibur + (ok ? 7 : -3), 0, 100); } gainSkill(p, 'karisma', 14);
  UI.float(b, ok && s.f[0] > 0 ? (s.rom ? '♥' : '+') : '−', ok && s.f[0] > 0); UI.sfx(ok ? 'yes' : 'no'); if (p.fam || b.fam) goal('kenal'); if (r.f >= 60) goal('teman');
  if (ok && s.set) { r.s = s.set; if (s.set === 'pacar') { goal('pacar'); UI.toast(`${p.name} dan ${b.name} sekarang berpacaran`, 'heart'); } else UI.toast(`${p.name} dan ${b.name} resmi menikah. Selamat!`, 'heart'); for (const q of [p, b]) buff(q, 'Sedang berbunga-bunga', 14, 24); }
  if (s.rom && !ok) buff(a, 'Ditolak halus', -7, 4);
  if (ok && s.move) { b.fam = true; b.guest = b.stroll = false; b.queue = []; b.job = null; goal('serumah'); UI.toast(`${b.name} pindah ke rumahmu. Kamu bisa mengendalikannya sekarang`, 'home'); }
  if (s.leave) { b.queue = [{ a: 'pulang' }]; } else if (b.stroll) { b.stroll = false; b.guest = true; b.until = S.t + 150; } UI.refresh();
}
// ---------- Kerja ----------
const workday = () => day() % 7 !== 6;
function workDone(p) { const j = p.job, J = JOBS[j.id], L = J.lv[j.lv]; if (!L) return; const pay = Math.round(L[1] * (.8 + mood(p) / 250)); j.last = day(); j.miss = 0; earn(p, pay); j.perf = clamp(j.perf + 14 + (mood(p) - 45) / 3 + lvl(p, J.skill) * 2 - j.lv * 2, 0, 100); p.need.hibur = clamp(p.need.hibur - 10, 0, 100); let m = `${p.name} pulang kerja membawa ${rp(pay)}`;
  if (j.perf >= 60 && j.lv < 4 && lvl(p, J.skill) >= (j.lv + 1) * 2) { j.lv++; j.perf = 20; m = `${p.name} naik jabatan menjadi ${J.lv[j.lv][0]}!`; goal('naik'); if (j.lv === 4) goal('puncak'); buff(p, 'Naik jabatan', 12, 24); UI.sfx('up'); } UI.toast(m, 'work'); UI.refresh(); }
function goWork(p) { if (p.cur?.q.a === 'kerja') return; abort(p); p.queue = [{ a: 'kerja' }]; }
function daily(p) { const j = p.job; if (!j || !workday()) return; const J = JOBS[j.id], h = hour(); if (h >= J.from - 1 && j.warn !== day() && h < J.from) { j.warn = day(); if (ACTS[p.cur?.q.a]?.sleep) finish(p); UI.toast(`${p.name} masuk kerja sejam lagi`, 'work'); } if (h >= J.from && h < J.from + .3 && j.go !== day()) { j.go = day(); goWork(p); } if (h >= J.to && j.chk !== day()) { j.chk = day(); if (j.last !== day() && !p.away && j.since !== day()) { j.miss = (j.miss || 0) + 1; j.perf = Math.max(0, j.perf - 25); UI.toast(j.miss > 2 ? `${p.name} diberhentikan karena sering bolos` : `${p.name} bolos kerja hari ini`, 'work'); if (j.miss > 2) p.job = null; } } }

// ---------- Otonomi ----------
function decide(p) {
  const fl = flood(p), guest = !p.fam; let b = null, bs = guest ? 3 : 7;
  for (const o of S.objs) for (const a of ITEMS[o.i].acts) { const A = ACTS[a]; if (A.auto === false || guest && !A.guest || blocked(p, a, o)) continue; if (freeSlot(o, p) < 0) continue; if (A.sleep && p.need.tenaga > (hour() > 21 || hour() < 5 ? 60 : 25)) continue; if (A.until && !A.sleep && p.need[A.until] > 60) continue;
    let s = 0; const n = A.est || A.n; for (const k in n) { const u = 1 - p.need[k] / 100; s += Math.min(100 - p.need[k], n[k] * (A.est ? 1 : A.dur)) * u * u * (p.fam && p.need[k] < 30 ? 2 : 1); } const t = best(fl, near(o)); if (!t) continue; s = s * rnd(1.2, .8) + (guest ? rnd(9) : 0) - t.cost * .03; if (s > bs) { bs = s; b = { a, o: o.id, auto: 1 }; } }
  for (const q of S.ppl) { if (q === p || q.away || q.stroll || q.cur?.with || ACTS[q.cur?.q.a]?.sleep || p.stroll || guest && !q.fam) continue; const u = 1 - p.need.sosial / 100, s = 34 * u * u * rnd(1.3, .7) + (guest ? rnd(13) : 0); if (s > bs) { bs = s; const r = rel(p.id, q.id); b = { s: pick(r.s ? ['ngobrol', 'canda', 'goda', 'puji'] : r.f > 40 ? ['ngobrol', 'canda', 'puji', 'curhat'] : ['ngobrol', 'canda', 'ngobrol']), p: q.id, auto: 1 }; } }
  return b;
}
function wander(p) { const fl = flood(p), k = Object.keys(fl.D).filter(k => fl.D[k] < 40 && +k.split(':')[1] < LOT.H); if (!k.length) return; const [x, z] = pick(k).split(':').map(Number); begin(p, { a: 'jalan', x, z, auto: 1 }); }

// ---------- Tetangga dan peristiwa ----------
function spawn(n, guest) { if (P(n.id)) return null; const p = mkPerson({ id: n.id, name: n.name, title: n.job, look: { ...n.look }, rom: n.rom, trait: '', x: -8.5, z: LOT.H + 1.5, guest, stroll: !guest, until: S.t + rnd(220, 130) }); p.need.sosial = rnd(60, 25); S.ppl.push(p); if (guest) begin(p, { a: 'jalan', x: pick([8, 9]), z: 12, auto: 1 }); else begin(p, { a: 'jalan', x: LOT.W + 8, z: LOT.H + (Math.random() * 3 | 0), auto: 1 }); return p; }
function invite(id) { const n = NPCS.find(n => n.id === id), p = P(id); if (hour() < 7 || hour() > 21) return UI.toast('Sudah malam, telepon lagi besok', 'phone'); if (p) { if (p.guest || p.fam) return; p.stroll = false; p.guest = true; p.until = S.t + 200; abort(p); begin(p, { a: 'jalan', x: 9, z: 12, auto: 1 }); } else spawn(n, true); UI.toast(`${n.name} sedang menuju rumahmu`, 'phone'); }
function hourly() {
  const h = Math.floor(hour()), out = NPCS.filter(n => !P(n.id)), guests = S.ppl.filter(p => p.guest).length;
  if (h >= 7 && h <= 20 && out.length) { const n = pick(out), close = Math.max(0, ...family().map(p => rel(p.id, n.id).f)); if (guests < 2 && family().some(p => !p.away) && Math.random() < .14 + close / 200) { spawn(n, true); UI.toast(`${n.name} datang berkunjung`, 'home'); } else if (Math.random() < .75) spawn(n, false); }
  if (h === 8 && day() % 3 === 2) { const v = S.objs.reduce((a, o) => a + ITEMS[o.i].p, 0) + Object.keys(S.walls).length * 10, b = Math.round((20 + v * .012) * (family().some(p => p.trait === 'hemat') ? .7 : 1)); if (S.bills) S.late++; S.bills += b; UI.toast(`Tagihan rumah datang: ${rp(b)}`, 'bill'); if (S.late >= 2 && S.power) { S.power = false; UI.toast('Listrik diputus karena tagihan menunggak', 'bill'); } }
  if (Math.random() < .035 && !S.rain) { S.rain = rnd(260, 90); UI.toast('Hujan turun, tanaman ikut tersiram', 'drop'); }
  if (Math.random() < .012 && !S.black && day() > 0) { S.black = rnd(140, 60); UI.toast('Mati lampu satu kampung', 'bolt'); for (const p of S.ppl) if (p.cur && ITEMS[O(p.cur.obj)?.i]?.elec) abort(p); }
  if (h === 16 && S.ev.bakso !== day() && Math.random() < .6 && family().some(p => !p.away)) { S.ev.bakso = day(); const f = family().filter(p => !p.away), c = f.length * 15; UI.ask('Ting ting ting!', `Tukang bakso lewat di depan rumah. Beli untuk ${f.length === 1 ? 'satu orang' : f.length + ' orang'}?`, [[`Beli (${rp(c)})`, () => { if (S.money < c) return UI.toast('Uangnya kurang', 'x'); S.money -= c; for (const p of f) { p.need.lapar = clamp(p.need.lapar + 50, 0, 100); buff(p, 'Bakso hangat', 6, 4); } }], ['Lain kali', () => { }]]); }
  if (h === 10 && day() % 7 === 6 && S.ev.arisan !== day()) { S.ev.arisan = day(); UI.ask('Arisan gang', 'Warga mengocok arisan pagi ini. Iurannya Rp50.000, dan satu dari enam peserta membawa pulang Rp300.000.', [['Ikut arisan', () => { if (S.money < 50) return UI.toast('Uangnya kurang', 'x'); S.money -= 50; for (const p of family()) { p.need.sosial = clamp(p.need.sosial + 30, 0, 100); for (const n of NPCS) rel(p.id, n.id).f = clamp(rel(p.id, n.id).f + 2, -100, 100); } if (Math.random() < 1 / 6) { S.money += 300; UI.toast('Namamu keluar! Kamu dapat Rp300.000', 'star'); UI.sfx('coin'); } else UI.toast('Belum dapat giliran, tapi seru bertemu warga', 'home'); }], ['Lewatkan', () => { }]]); }
  if (!S.cat && day() >= 1 && h > 8 && h < 18 && S.ev.cat !== day() && Math.random() < .25) { S.ev.cat = day(); UI.ask('Meong?', 'Seekor kucing oranye duduk di depan gerbang dan menatapmu.', [['Pelihara', () => { S.cat = { x: 8.5, z: 13.5, path: [], face: 0, wait: 0 }; goal('kucing'); }], ['Biarkan pergi', () => { }]]); }
}
// ---------- Langkah simulasi (dt dalam menit) ----------
function move(p, dt, v) { let d = v * dt; while (d > 0 && p.path.length) { const [x, z] = p.path[0], tx = x + .5, tz = z + .5, l = Math.hypot(tx - p.x, tz - p.z); if (l > .001) p.face = Math.atan2(tx - p.x, tz - p.z); if (l <= d) { p.x = tx; p.z = tz; p.path.shift(); d -= l; } else { p.x += (tx - p.x) / l * d; p.z += (tz - p.z) / l * d; d = 0; } } return !p.path.length; }
function stepPerson(p, dt) {
  const c = p.cur, A = c && ACTS[c.q.a], sl = A?.sleep && c.phase === 'do';
  if (p.fam) { for (const k in NEEDS) { let d = NEEDS[k].d; if (sl) d = k === 'tenaga' ? 0 : d * .35; if (p.away) d *= .6; if (k === 'tenaga' && p.trait === 'kuat') d *= .75; p.need[k] = clamp(p.need[k] - d * dt, 0, 100); } daily(p); emergencies(p); }
  p.buffs = p.buffs.filter(b => b.u > S.t);
  if (!p.cur) { if (p.queue.length) { begin(p, p.queue.shift()); return; } p.idle += dt;
    if (p.stroll) { S.ppl.splice(S.ppl.indexOf(p), 1); return; } if (p.guest && (S.t > p.until || hour() > 21.7)) { begin(p, { a: 'pulang' }); return; }
    if (p.idle > 6 && (!p.fam || S.auto)) { const q = decide(p); if (q) begin(p, q); else if (Math.random() < .4) wander(p); p.idle = p.cur ? 0 : 1; } return; }
    if (p.cur !== c) return; // jadwal kerja atau keadaan darurat baru saja mengganti aksi
  if (c.phase === 'go') { const b = c.q.s ? P(c.q.p) : A?.cat ? S.cat : null; if ((c.q.s || A?.cat) && (!b || b.away)) return release(p); const done = move(p, dt, 2.3); if (b && !done && (Math.abs(b.x - c.bx - .5) > 1.6 || Math.abs(b.z - c.bz - .5) > 1.6)) { c.tries = (c.tries || 0) + 1; if (c.tries > 25 || !chase(p)) return release(p); } if (done) { if (b && Math.hypot(b.x - p.x, b.z - p.z) > 2.3 && (c.tries = (c.tries || 0) + 1) < 25 && chase(p) && p.path.length) return; arrive(p); } return; }
  c.t += dt; if (c.with && c.q.p === p.id) { if (P(c.with)?.cur?.with !== p.id) release(p); return; }
  if (c.with && !P(c.with)) return release(p); const n = A?.n; if (n) for (const k in n) p.need[k] = clamp(p.need[k] + n[k] * dt, 0, 100); if (c.meal) p.need.lapar = clamp(p.need.lapar + c.meal / c.dur * dt, 0, 100); if (A?.skill) gainSkill(p, A.skill, dt * (A.rate || 1));
  if (c.t >= c.dur || A?.until && p.need[A.until] >= 99.9) finish(p);
}
function emergencies(p) {
  if (p.away) return; const n = p.need; if (n.toilet <= 0) { n.toilet = 60; n.bersih = Math.min(n.bersih, 12); buff(p, 'Tidak sempat ke toilet', -14, 5); UI.toast(`${p.name} tidak sempat ke toilet`, 'drop'); }
  if (n.tenaga <= 0 && !ACTS[p.cur?.q.a]?.sleep) { abort(p); p.queue = []; begin(p, { a: 'pingsan' }); UI.toast(`${p.name} ketiduran karena kelelahan`, 'moon'); }
  if (n.lapar <= 0) { const c = Math.min(S.money, 120); S.money -= c; n.lapar = 45; n.tenaga = Math.max(n.tenaga, 30); buff(p, 'Baru dari puskesmas', -12, 10); UI.toast(`${p.name} lemas kelaparan dan dirawat di puskesmas (${rp(c)})`, 'bowl'); }
  for (const k in n) { p.warned ||= {}; if (n[k] < 18 && !p.warned[k]) { p.warned[k] = 1; UI.toast(`${p.name} ${NEEDS[k].w}`, NEEDS[k].ic); } else if (n[k] > 40) p.warned[k] = 0; }
}
function stepCat(dt) { const c = S.cat; if (!c) return; if (c.wait > 0) { c.wait -= dt; return; } if (move(c, dt, 1.5)) { if (Math.random() < .5) c.wait = rnd(40, 10); else { const f = flood(c), k = Object.keys(f.D).filter(k => f.D[k] < 45 && +k.split(':')[1] < LOT.H); if (k.length) c.path = f.path(...pick(k).split(':').map(Number)); } } }
function step(dt) {
  const h0 = Math.floor(S.t / 60); S.t += dt; for (const p of [...S.ppl]) stepPerson(p, dt); stepCat(dt); if (S.rain > 0) S.rain = Math.max(0, S.rain - dt); if (S.black > 0 && (S.black = Math.max(0, S.black - dt)) === 0) UI.toast('Listrik menyala lagi', 'bolt');
  for (const o of S.objs) if (o.s?.plant) { const s = o.s, a = s.grow >= 1 ? 3 : s.grow > .4 ? 2 : 1, w = s.wet > 0; if (S.rain > 0) s.wet = 900; if (s.wet > 0) { s.wet -= dt; s.grow = Math.min(1, s.grow + dt / 2400); } if ((s.grow >= 1 ? 3 : s.grow > .4 ? 2 : 1) !== a || s.wet > 0 !== w) putObj(o); }
  if (Math.floor(S.t / 60) !== h0) hourly();
}
const quick = () => family().every(p => p.away || ACTS[p.cur?.q.a]?.sleep && p.cur.phase === 'do');
