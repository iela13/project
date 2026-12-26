// Mode bangun: menata barang, tembok, dan lantai.
const B = { on: false, tool: 'item', cat: 'santai', item: null, sel: null, move: null, r: 0, c: 0, x: 8, z: 11, wall: 'tembok', wc: 0, floor: 'kayu', undo: [], ok: false };
const WT = { tembok: ['Tembok', 20], pintu: ['Pintu', 90], jendela: ['Jendela', 70], cat: ['Cat', 5], hapus: ['Hapus', 0] };
const snap = () => { B.undo.push(JSON.stringify([S.objs, S.walls, S.floors, S.money])); if (B.undo.length > 40) B.undo.shift(); };
function enterBuild() { B.on = true; B.old = S.speed || 1; S.speed = 0; B.undo = []; B.item = B.sel = B.move = null; document.body.classList.add('building'); $('build').hidden = false; V.grid.visible = true; closeMenu(); drawBuild(); }
function exitBuild() {
  cancelGhost(); B.on = false; B.sel = null; S.speed = B.old; document.body.classList.remove('building'); $('build').hidden = $('objbar').hidden = true; V.grid.visible = false; if (V.selbox) V.scene.remove(V.selbox); calcIndoor(); buildWalls(true); calcOcc();
  for (const p of S.ppl) { if (p.away) continue; const q = p.cur?.q; abort(p); p.path = []; const x = Math.floor(p.x), z = Math.floor(p.z); if (!okT(x, z)) { let b = [8, 13], m = 1e9; for (let i = 0; i < LOT.W; i++) for (let j = 0; j < LOT.H; j++) { const d = Math.hypot(i - x, j - z); if (okT(i, j) && d < m) { m = d; b = [i, j]; } } p.x = b[0] + .5; p.z = b[1] + .5; } if (q && !q.s && (q.o || q.a === 'kerja' || q.a === 'pulang' || p.stroll)) p.queue.unshift(q); } if (S.cat) S.cat.path = []; hud(true); save();
}
function doUndo() { const u = B.undo.pop(); if (!u) return; [S.objs, S.walls, S.floors, S.money] = JSON.parse(u); cancelGhost(); B.sel = null; rebuildWorld(); drawBuild(); hud(); }
const worth = o => Math.round(ITEMS[o.i].p * .75);
function drawBuild() {
  const T3 = { item: 'Barang', wall: 'Tembok', floor: 'Lantai' }; let h = `<div class="top">${Object.entries(T3).map(([k, l]) => `<button type="button" class="chip" data-tool="${k}" aria-pressed="${B.tool === k}">${l}</button>`).join('')}<span class="sp"></span><button type="button" class="ico" data-undo aria-label="Urungkan" title="Urungkan" ${B.undo.length ? '' : 'disabled'}>${ic('undo')}</button><button type="button" class="go" data-done>Selesai</button></div>`;
  if (B.tool === 'item') h += `<div class="strip">${Object.entries(CATS).map(([k, l]) => `<button type="button" class="chip" data-cat="${k}" aria-pressed="${B.cat === k}">${l}</button>`).join('')}</div><div class="strip" id="goods">${Object.entries(ITEMS).filter(([, i]) => i.c === B.cat).map(([k, i]) => `<button type="button" class="card ${i.p > S.money ? 'poor' : ''}" data-item="${k}" aria-pressed="${B.item === k}"><img src="${thumbs.item(k, B.item === k ? B.c : 0)}" alt="">${i.l}<b>${rp(i.p)}</b></button>`).join('')}</div><p>${B.item ? 'Ketuk di lahan untuk menaruh barang.' : 'Pilih barang untuk dibeli, atau ketuk barang di rumah untuk memindah dan menjualnya.'}</p>`;
  if (B.tool === 'wall') h += `<div class="strip">${Object.entries(WT).map(([k, [l, p]]) => `<button type="button" class="chip" data-wt="${k}" aria-pressed="${B.wall === k}">${l}${p ? ' ' + rp(p) : ''}</button>`).join('')}</div><div class="strip">${WALLC.map((c, i) => `<button type="button" class="sw" data-wc="${i}" aria-pressed="${B.wc === i}" aria-label="Warna ${i + 1}" style="background:${c}"></button>`).join('')}</div><p>Ketuk atau seret di garis petak. Pintu dan jendela menggantikan tembok di garis yang sama.</p>`;
  if (B.tool === 'floor') h += `<div class="strip">${Object.entries({ ...FLOORS, hapus: 'Kembalikan rumput' }).map(([k, l]) => `<button type="button" class="chip" data-fl="${k}" aria-pressed="${B.floor === k}">${l}</button>`).join('')}</div><p>Seret di lahan untuk memasang lantai, ${rp(8)} per petak.</p>`;
  const s = $('goods')?.scrollLeft; put($('build'), h); if (s && $('goods')) $('goods').scrollLeft = s; objbar();
}
function objbar() {
  const b = $('objbar'); if (V.selbox) { V.scene.remove(V.selbox); V.selbox = null; }
  if (B.item || B.move) { b.innerHTML = `<span>${ITEMS[B.item || B.move.i].l}</span><button type="button" data-o="rot">Putar</button><button type="button" data-o="col">Warna</button><button type="button" class="x" data-o="stop">Batal</button>`; b.hidden = false; }
  else if (B.sel) { const o = O(B.sel); b.innerHTML = `<span>${ITEMS[o.i].l}</span><button type="button" data-o="move" class="y">Pindah</button><button type="button" data-o="rot">Putar</button><button type="button" data-o="col">Warna</button><button type="button" class="x" data-o="sell">Jual ${rp(worth(o))}</button>`; b.hidden = false; V.selbox = new T.BoxHelper(V.obj[o.id], '#e8356d'); V.scene.add(V.selbox); }
  else b.hidden = true;
}
function canPlace(o) {
  const I = ITEMS[o.i], [w, d] = dims(o); if (o.x < 0 || o.z < 0 || o.x + w > LOT.W || o.z + d > LOT.H) return 'Di luar lahan'; const mine = new Set(); for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) mine.add(o.x + i + ':' + (o.z + j));
  if (I.wall) { if (S.walls[backEdge(o)]?.t !== 1) return 'Harus menempel di tembok'; return S.objs.some(q => q.id !== o.id && ITEMS[q.i].wall && q.x === o.x && q.z === o.z && q.r === o.r) ? 'Sudah ada hiasan di sini' : null; }
  if (!I.flat) { if (mine.has('8:13') || mine.has('9:13')) return 'Jangan menutup gerbang'; for (const q of S.objs) if (q.id !== o.id && !ITEMS[q.i].flat) { const [a, b] = dims(q); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) if (mine.has(q.x + i + ':' + (q.z + j))) return 'Petaknya sudah terisi'; } }
  for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) if (i && S.walls[`v:${o.x + i}:${o.z + j}`] || j && S.walls[`h:${o.x + i}:${o.z + j}`]) return 'Terhalang tembok'; return null;
}
const ghostObj = () => { const o = { id: B.move?.id || 'ghost', i: B.item || B.move.i, r: B.r, c: B.c, x: B.x, z: B.z, s: B.move?.s }, [w, d] = dims(o); o.x = Math.round(B.gx - w / 2); o.z = Math.round(B.gz - d / 2); return o; };
function ghost(p) {
  if (p) { B.gx = p.x; B.gz = p.z; } if (!B.item && !B.move) return; B.gx ??= V.tx; B.gz ??= V.tz; const o = ghostObj(), k = o.i + o.c; if (V.gk !== k) { if (V.gh) V.scene.remove(V.gh); V.gh = makeItem(o.i, o.c, o.s); V.gk = k; const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, opacity: .55, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .05; V.gh.add(m); V.gh.pl = m; V.scene.add(V.gh); }
  const [cx, cz] = center(o); V.gh.position.set(cx, .06, cz); V.gh.rotation.y = o.r * Math.PI / 2; V.gh.pl.scale.set(ITEMS[o.i].w, ITEMS[o.i].d, 1); B.no = canPlace(o) || (B.item && S.money < ITEMS[o.i].p ? 'Uangnya kurang' : null); V.gh.pl.material.color.set(B.no ? '#ff2f5e' : '#4fe08a');
}
function cancelGhost() { if (V.gh) V.scene.remove(V.gh); V.gh = V.gk = null; if (B.move && V.obj[B.move.id]) V.obj[B.move.id].visible = true; B.item = B.move = null; }
function placeNow() {
  if (B.no) return UI.toast(B.no, 'x'); const o = ghostObj(); snap(); if (B.move) { Object.assign(B.move, { x: o.x, z: o.z, r: o.r, c: o.c }); const m = B.move; cancelGhost(); putObj(m); B.sel = m.id; } else { o.id = uid(); delete o.s; S.money -= ITEMS[o.i].p; S.objs.push(o); putObj(o); goal('hias'); if (S.money < ITEMS[o.i].p) cancelGhost(); } UI.sfx('put'); calcOcc(); ghost(); drawBuild(); hud();
}
function edgeAt(p) { const x = Math.floor(p.x), z = Math.floor(p.z), fx = p.x - x, fz = p.z - z, d = [[fz, `h:${x}:${z}`], [1 - fz, `h:${x}:${z + 1}`], [fx, `v:${x}:${z}`], [1 - fx, `v:${x + 1}:${z}`]].sort((a, b) => a[0] - b[0]); return x < 0 || z < 0 || x >= LOT.W || z >= LOT.H ? null : d[0][1]; }
function paint(p) { // dipakai alat tembok dan lantai, sekali untuk tiap garis/petak
  if (!p) return; const k = B.tool === 'wall' ? edgeAt(p) : p.x >= 0 && p.z >= 0 && p.x < LOT.W && p.z < LOT.H ? Math.floor(p.x) + ':' + Math.floor(p.z) : null; if (!k || B.did.has(k)) return; B.did.add(k);
  const pay = c => { if (S.money < c) { UI.toast('Uangnya kurang', 'x'); return false; } if (!B.snapd) { snap(); B.snapd = true; } S.money -= c; UI.sfx('put'); return true; };
  if (B.tool === 'floor') { if (B.floor === 'hapus') { if (S.floors[k] && pay(0)) delete S.floors[k]; } else if (S.floors[k] !== B.floor && pay(8)) S.floors[k] = B.floor; paintGround(); hud(); return; }
  const w = S.walls[k], [t, a, b] = k.split(':'), t1 = [+a, +b], t2 = t === 'h' ? [+a, b - 1] : [a - 1, +b];
  if (B.wall === 'hapus') { if (w && pay(0)) delete S.walls[k]; } else if (B.wall === 'cat') { if (w && w.c !== B.wc && pay(5)) w.c = B.wc; }
  else { const n = { tembok: 1, pintu: 2, jendela: 3 }[B.wall]; if (w?.t === n) return; const inO = (o, [x, z]) => { const [i, j] = dims(o); return x >= o.x && x < o.x + i && z >= o.z && z < o.z + j; }; if (S.objs.some(o => inO(o, t1) && inO(o, t2))) return UI.toast('Ada barang di garis ini', 'x'); if (pay(WT[B.wall][1])) S.walls[k] = { t: n, c: w ? w.c : B.wc }; }
  S.objs = S.objs.filter(o => { if (ITEMS[o.i].wall && S.walls[backEdge(o)]?.t !== 1) { S.money += ITEMS[o.i].p; V.root.remove(V.obj[o.id]); delete V.obj[o.id]; return false; } return true; }); calcIndoor(); buildWalls(true); hud();
}
function objAct(k) {
  const o = O(B.sel), g = B.item || B.move; if (k === 'stop') { cancelGhost(); drawBuild(); } if (k === 'rot' && g) { B.r = (B.r + 1) % 4; ghost(); } if (k === 'col' && g) { B.c = (B.c + 1) % ACC.length; ghost(); } if (g || !o) return;
  if (k === 'move') { B.move = o; B.sel = null; B.r = o.r; B.c = o.c || 0;[B.gx, B.gz] = center(o); V.obj[o.id].visible = false; ghost(); drawBuild(); }
  if (k === 'rot') { for (let i = 1; i < 4; i++) { const q = { ...o, r: (o.r + i) % 4 }; if (!canPlace(q)) { snap(); o.r = q.r; putObj(o); calcOcc(); drawBuild(); return; } } UI.toast('Tidak cukup ruang untuk memutar', 'x'); }
  if (k === 'col') { snap(); o.c = ((o.c || 0) + 1) % ACC.length; putObj(o); drawBuild(); }
  if (k === 'sell') { snap(); S.money += worth(o); V.root.remove(V.obj[o.id]); delete V.obj[o.id]; S.objs = S.objs.filter(q => q !== o); B.sel = null; UI.sfx('coin'); calcOcc(); drawBuild(); hud(); }
}
function bindBuild() {
  $('build').onclick = e => { const d = e.target.closest('button')?.dataset; if (!d) return; UI.sfx('tap'); if ('done' in d) return exitBuild(); if ('undo' in d) return doUndo(); if (d.tool) { cancelGhost(); B.sel = null; B.tool = d.tool; } if (d.cat) B.cat = d.cat; if (d.item) { const s = B.item === d.item; cancelGhost(); B.sel = null; if (!s) { B.item = d.item; B.c = 0; B.r = 0; B.gx = V.tx; B.gz = V.tz; ghost(); } } if (d.wt) B.wall = d.wt; if (d.wc) { B.wc = +d.wc; if (B.wall === 'hapus') B.wall = 'cat'; } if (d.fl) B.floor = d.fl; drawBuild(); };
  $('objbar').onclick = e => { const k = e.target.closest('button')?.dataset.o; if (k) objAct(k); };
}
