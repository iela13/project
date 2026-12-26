// Panggung 3D: kamera, tanah, tembok, barang, cahaya siang-malam, dan lingkungan gang.
let S; // keadaan permainan (lihat sim.js)
const V = { ren: null, scene: null, cam: null, tx: 9, tz: 8, yaw: .62, pitch: .72, dist: 27, wallMode: 0, obj: {}, ppl: {}, wallKey: '' };
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b), pick = a => a[Math.floor(Math.random() * a.length)];

function initWorld(canvas) {
  const small = Math.min(innerWidth, innerHeight) < 600;
  V.ren = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  V.ren.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2)); V.ren.shadowMap.enabled = true; V.ren.shadowMap.type = T.PCFSoftShadowMap;
  V.scene = new T.Scene(); V.scene.fog = new T.Fog('#bfe6ee', 45, 95); V.cam = new T.PerspectiveCamera(30, 1, 1, 160);
  V.hemi = new T.HemisphereLight('#fff', '#b98', 1.5); V.scene.add(V.hemi);
  V.sun = new T.DirectionalLight('#fff', 2.5); V.sun.castShadow = true; V.sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(V.sun.shadow.camera, { left: -17, right: 17, top: 15, bottom: -15, near: 1, far: 70 }); V.sun.shadow.bias = -.0006; V.sun.shadow.normalBias = .03; V.sun.target.position.set(9, 0, 8); V.scene.add(V.sun, V.sun.target);
  V.lamps = [0, 1, 2, 3].map(() => { const l = new T.PointLight('#ffcf8a', 0, 9, 1.4); V.scene.add(l); return l; });
  V.root = new T.Group(); V.walls = new T.Group(); V.scene.add(V.root, V.walls);
  // tanah lahan: satu kanvas yang dilukis ulang ketika lantai berubah
  V.gc = document.createElement('canvas'); V.gc.width = LOT.W * 64; V.gc.height = LOT.H * 64; V.gt = new T.CanvasTexture(V.gc); V.gt.colorSpace = T.SRGBColorSpace; V.gt.anisotropy = 8;
  const lot = new T.Mesh(new T.PlaneGeometry(LOT.W, LOT.H), new T.MeshLambertMaterial({ map: V.gt })); lot.rotation.x = -Math.PI / 2; lot.position.set(LOT.W / 2, 0, LOT.H / 2); lot.receiveShadow = true; V.scene.add(lot);
  // cincin melati penanda warga terpilih
  V.ring = new T.Group(); V.ringM = new T.MeshBasicMaterial({ color: '#fff' }); for (let i = 0; i < 6; i++) { const m = new T.Mesh(geo('pt', () => new T.SphereGeometry(.13, 10, 6)), V.ringM); m.position.set(Math.sin(i * 1.0472) * .46, .03, Math.cos(i * 1.0472) * .46); m.scale.set(.62, .16, 1.15); m.rotation.y = i * 1.0472; V.ring.add(m); } V.scene.add(V.ring);
  V.grid = new T.GridHelper(1, 1); const gp = []; for (let x = 0; x <= LOT.W; x++) gp.push(x, 0, 0, x, 0, LOT.H); for (let z = 0; z <= LOT.H; z++) gp.push(0, 0, z, LOT.W, 0, z);
  V.grid = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(gp, 3)), new T.LineBasicMaterial({ color: '#fff', transparent: true, opacity: .38 })); V.grid.position.y = .02; V.grid.visible = false; V.scene.add(V.grid);
  const rp = []; for (let i = 0; i < 700; i++) { const x = rnd(34, -8), y = rnd(16), z = rnd(28, -6); rp.push(x, y, z, x + .04, y + .5, z); }
  V.rain = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(rp, 3)), new T.LineBasicMaterial({ color: '#dff3ff', transparent: true, opacity: .55 })); V.rain.visible = false; V.rain.frustumCulled = false; V.scene.add(V.rain);
  environment();
}
function environment() {
  const g = new T.Group(); V.scene.add(g); V.nightWin = glow('#7fb4c4');
  const flat = (w, d, c, x, z, y) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), typeof c === 'string' ? mat(c) : c); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
  flat(200, 200, '#86b84f', 9, 7, -.03);
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#a9a49c'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { x.fillStyle = ['#bdb7ad', '#b4aea4', '#c6c0b5', '#b9b1a5'][(i * 3 + j * 5) % 4]; x.fillRect(i * 32 + (j % 2) * 16 + 1, j * 16 + 1, 30, 14); if (j % 2 && i === 3) x.fillRect(-15, j * 16 + 1, 30, 14); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(45, 1.6); t.anisotropy = 8;
  flat(90, 3.2, new T.MeshLambertMaterial({ map: t }), 9, LOT.H + 1.6, -.01); flat(90, .5, '#6f6a62', 9, LOT.H + 3.45, -.005);
  // rumah tetangga
  const house = (x, z, r, w, d, wall, roof) => {
    const h = new T.Group(); h.position.set(x, 0, z); h.rotation.y = r; g.add(h); box(h, wall, w, 2.5, d); box(h, '#8d5a3a', w + .1, .35, d + .1);
    const s = new T.Shape(); s.moveTo(-d / 2 - .7, 0); s.lineTo(0, 1.9); s.lineTo(d / 2 + .7, 0); const rf = add(h, new T.ExtrudeGeometry(s, { depth: w + 1.1, bevelEnabled: false }), roof, -(w + 1.1) / 2, 2.42, 0); rf.rotation.y = Math.PI / 2;
    for (let i = 1; i < 7; i++) for (const q of [-1, 1]) { const k = i / 7, m = box(h, '#8f3f2b', w + 1.12, .06, .07, 0, 2.42 + 1.9 * (1 - k) + .01, q * k * (d / 2 + .7)); m.castShadow = false; }
    box(h, DARK, .95, 1.9, .08, -w * .22, 0, d / 2 + .02); box(h, '#f4f1ea', 1.5, 1.05, .06, w * .2, .95, d / 2 + .02); const win = box(h, V.nightWin, 1.3, .85, .06, w * .2, 1.05, d / 2 + .04); win.castShadow = false;
    box(h, WHITE, w * .9, .14, 1.3, 0, 0, d / 2 + .7); for (const q of [-1, 1]) box(h, WHITE, .14, 2.2, .14, q * w * .42, 0, d / 2 + 1.2); const a = box(h, roof, w + .6, .09, 1.7, 0, 2.2, d / 2 + .75); a.rotation.x = .2;
  };
  const R = ['#c25a3c', '#b04f37', '#cf6b48'], W = ['#f3d9a4', '#9fd3cf', '#f0b3a6', '#e9e4d6', '#b9c4e4', '#f1c65f'];
  [-15, -6, 3, 12, 21, 31].forEach((x, i) => house(x, -5.2 - (i % 2), 0, 6.4, 5, W[i], R[i % 3]));
  house(-6, 6.5, 0, 6.5, 6, W[2], R[1]); house(-15, 7, 0, 6.5, 6, W[4], R[0]); house(24.5, 6.5, 0, 6.5, 6, W[1], R[2]); house(34, 7, 0, 6.5, 6, W[0], R[0]);
  [-14, -5, 14.5, 24, 33].forEach((x, i) => house(x, 23.4, Math.PI, 6.4, 4.6, W[(i + 3) % 6], R[(i + 1) % 3]));
  // warung di seberang
  const w = new T.Group(); w.position.set(5, 0, 21); w.rotation.y = Math.PI; g.add(w); box(w, '#1f7a8c', 4.6, 1, 1.9); box(w, WOOD, 4.8, .08, 2.2, 0, 1); for (const x of [-2.2, 2.2]) for (const z of [-.9, .9]) box(w, WOOD, .1, 2.4, .1, x, 0, z); box(w, '#e8dcc0', 4.6, 1.3, .08, 0, 1.05, -.9);
  for (let i = 0; i < 8; i++) { const a = box(w, i % 2 ? '#f7f5ef' : '#e8356d', .66, .07, 3.2, -2.31 + i * .66, 2.4, .35); a.rotation.x = .2; } for (let i = 0; i < 9; i++) cyl(w, ACC[i % 5], .13, .13, .3, -1.9 + i * .48, 1.08, -.45, 12); for (let i = 0; i < 6; i++) box(w, ACC[(i + 2) % 5], .16, .42, .05, -1.6 + i * .62, 1.9, .95);
  // pagar lahan dengan gerbang
  const f = (x, z, l, r) => { const q = new T.Group(); q.position.set(x, 0, z); q.rotation.y = r; g.add(q); box(q, '#f4f1ea', l, .3, .14, l / 2); for (let i = 0; i <= l * 2.5; i++) box(q, '#1f7a8c', .08, .5, .05, i / 2.5, .3); box(q, '#1f7a8c', l, .06, .07, l / 2, .68); };
  f(-.1, LOT.H, 8, 0); f(10.1, LOT.H, 8, 0); f(-.1, LOT.H, LOT.H, Math.PI / 2); f(18.1, LOT.H, LOT.H, Math.PI / 2); f(-.1, -.1, 18.2, 0);
  for (const x of [7.95, 10.05]) { box(g, WHITE, .3, 1.25, .3, x, 0, LOT.H); sph(g, '#e8356d', .17, x, 1.38, LOT.H); }
  // tiang listrik, kabel, pohon
  const pts = []; for (const x of [-22, -4, 19.5, 40]) { cyl(g, '#8f8a82', .09, .13, 6, x, 0, 18.1, 8); box(g, '#6a5a4a', .1, .1, 1.3, x, 5.5, 18.1); pts.push(x); }
  for (let i = 0; i < 3; i++) for (const z of [-.5, .5]) { const p = []; for (let k = 0; k <= 14; k++) { const u = k / 14; p.push(new T.Vector3(lerp(pts[i], pts[i + 1], u), 5.6 - Math.sin(u * Math.PI) * .7, 18.1 + z)); } g.add(new T.Line(new T.BufferGeometry().setFromPoints(p), new T.LineBasicMaterial({ color: '#3a3a40' }))); }
  const tree = (x, z, s) => { cyl(g, '#7d5a3c', .14 * s, .22 * s, 1.7 * s, x, 0, z, 8); [[0, 2.3, 0, 1], [.7, 1.9, .3, .7], [-.6, 2, -.3, .75], [.1, 2.9, -.2, .7]].forEach(([a, b, c, r], i) => sph(g, i % 2 ? LEAF : LEAF2, +(r * s).toFixed(2), x + a * s, b * s, z + c * s, [1, .85, 1])); };
  [[-1.8, 1, 1.2], [20, 1.2, 1.3], [-1.6, 11, 1], [19.7, 11.5, .9], [-10.5, 12, 1.1], [29.5, 12, 1.2], [10, 21.5, 1.1], [19.3, 22, 1], [0, 21.8, .9], [8, -2, 1.2], [16.5, -2.2, 1], [-1.5, -3, 1.1]].forEach(a => tree(...a));
  for (const x of [-9, 28, 38]) { const q = makeItem('pisang'); q.position.set(x, 0, 12.4); q.scale.setScalar(1.4); g.add(q); }
}

// ---------- Lantai ----------
function paintGround() {
  const x = V.gc.getContext('2d'), U = 64; let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  x.fillStyle = '#86b84f'; x.fillRect(0, 0, V.gc.width, V.gc.height);
  for (let i = 0; i < 1500; i++) { x.fillStyle = r() > .5 ? 'rgba(160,205,95,.55)' : 'rgba(85,135,50,.4)'; x.fillRect(r() * V.gc.width, r() * V.gc.height, 3, 5 + r() * 6); }
  for (const k in S.floors) {
    const [gx, gz] = k.split(':').map(Number), a = gx * U, b = gz * U, f = S.floors[k]; const R = (c, X, Y, W, H) => { x.fillStyle = c; x.fillRect(a + X, b + Y, W, H); };
    if (f === 'tegel') { R('#efe3cb', 0, 0, 64, 64); x.save(); x.translate(a + 32, b + 32); x.fillStyle = '#c4553f'; for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(12, -12, 0, -26); x.quadraticCurveTo(-12, -12, 0, 0); x.fill(); } x.fillStyle = '#2f7f86'; for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(32, 32); x.arc(32, 32, 15, Math.PI, Math.PI * 1.5); x.fill(); } x.fillStyle = '#e9b949'; x.beginPath(); x.arc(0, 0, 5, 0, 7); x.fill(); x.restore(); }
    else if (f === 'kayu') for (let i = 0; i < 4; i++) { R(['#c08a55', '#b57d49', '#c9945f', '#ba8350'][(i + gz * 3 + gx) % 4], 0, i * 16, 64, 15); R('#8f5f36', 0, i * 16 + 15, 64, 1); R('#8f5f36', ((i * 23 + gx * 17) % 4) * 16, i * 16, 1.5, 15); }
    else if (f === 'putih') for (let i = 0; i < 4; i++) R(i % 3 ? '#e2ecec' : '#f3f8f7', (i % 2) * 32 + 1, (i >> 1) * 32 + 1, 31, 31);
    else if (f === 'teraso') { R('#e3ddd2', 0, 0, 64, 64); for (let i = 0; i < 26; i++) { x.fillStyle = ['#b9846a', '#7d9a97', '#9b958b', '#d1a94f'][i % 4]; x.beginPath(); x.ellipse(a + 3 + r() * 58, b + 3 + r() * 58, 1.5 + r() * 2.5, 1.5 + r(), r() * 3, 0, 7); x.fill(); } R('rgba(0,0,0,.12)', 63, 0, 1, 64); R('rgba(0,0,0,.12)', 0, 63, 64, 1); }
    else if (f === 'bata') { R('#d9b8a0', 0, 0, 64, 64); for (let i = 0; i < 4; i++) for (let j = -1; j < 2; j++) { const X = Math.max(0, j * 32 + (i % 2) * 16 + 1), E = Math.min(64, j * 32 + (i % 2) * 16 + 31); if (E > X) R(['#c0664a', '#b35a41', '#ca7355'][(i + j + gx + 3) % 3], X, i * 16 + 1, E - X, 14); } }
    else if (f === 'batu') for (const [X, Y, s] of [[18, 18, 15], [47, 22, 13], [20, 48, 12], [48, 50, 13]]) { x.fillStyle = '#c9c5bb'; x.beginPath(); x.ellipse(a + X, b + Y, s, s * .85, X, 0, 7); x.fill(); }
  }
  V.gt.needsUpdate = true;
}
// ---------- Tembok ----------
let indoor = new Set();
function calcIndoor() { // petak yang tidak terhubung ke luar adalah dalam ruangan
  const out = new Set(), q = []; const push = (x, z) => { const k = x + ':' + z; if (x < -1 || z < -1 || x > LOT.W || z > LOT.H || out.has(k)) return; out.add(k); q.push([x, z]); }; push(-1, -1);
  while (q.length) { const [x, z] = q.pop(); if (!S.walls[`v:${x + 1}:${z}`]) push(x + 1, z); if (!S.walls[`v:${x}:${z}`]) push(x - 1, z); if (!S.walls[`h:${x}:${z + 1}`]) push(x, z + 1); if (!S.walls[`h:${x}:${z}`]) push(x, z - 1); }
  indoor = new Set(); for (let x = 0; x < LOT.W; x++) for (let z = 0; z < LOT.H; z++) if (!out.has(x + ':' + z)) indoor.add(x + ':' + z);
}
const camDir = () => [-Math.sin(V.yaw), -Math.cos(V.yaw)]; // arah pandang pada bidang tanah
function wallCut(k) { if (V.wallMode === 1) return false; if (V.wallMode === 2) return true; const [t, x, z] = k.split(':'), [dx, dz] = camDir(); return indoor.has(t === 'h' ? `${x}:${dz < 0 ? z - 1 : z}` : `${dx < 0 ? x - 1 : x}:${z}`); }
function buildWalls(force) {
  const [dx, dz] = camDir(), key = V.wallMode + '' + (dx < 0) + (dz < 0); if (!force && key === V.wallKey) return; V.wallKey = key; V.walls.clear();
  for (const k in S.walls) {
    const [t, x, z] = k.split(':'), w = S.walls[k], cut = wallCut(k), g = new T.Group(); g.position.set(+x + (t === 'h' ? .5 : 0), 0, +z + (t === 'v' ? .5 : 0)); if (t === 'v') g.rotation.y = Math.PI / 2; V.walls.add(g); g.userData.wall = k;
    const H = cut ? .34 : 2.35, c = WALLC[w.c] || WALLC[0], L = 1.12, D = .12;
    if (w.t === 2) { if (cut) for (const s of [-.5, .5]) box(g, DARK, .1, .42, .16, s); else { box(g, c, L, .35, D, 0, 2); for (const s of [-.48, .48]) box(g, DARK, .09, 2.02, .17, s); box(g, DARK, 1.05, .09, .17, 0, 1.96); const p = new T.Group(); p.position.set(-.44, 0, 0); p.rotation.y = 1.9; g.add(p); box(p, '#1f7a8c', .84, 1.92, .05, .42); sph(p, '#e9c25a', .035, .74, .95, .05); } }
    else if (w.t === 3 && !cut) { box(g, c, L, .85, D); box(g, c, L, .45, D, 0, 1.9); for (const s of [-.47, .47]) box(g, DARK, .1, 1.05, .17, s, .85); box(g, DARK, 1.02, .08, .2, 0, .82); box(g, DARK, 1.02, .08, .17, 0, 1.84); box(g, DARK, .05, 1, .08, 0, .88); const q = box(g, V.nightWin2 ||= new T.MeshLambertMaterial({ color: '#bfeaf2', transparent: true, opacity: .4 }), .86, .98, .03, 0, .88); q.castShadow = false; }
    else box(g, c, L, H, D);
    if (cut && w.t !== 2) box(g, w.t === 3 ? '#1f7a8c' : '#fff', L + .01, .05, D + .03, 0, H - .02); else if (!cut) { box(g, WHITE, L + .01, .06, D + .04, 0, 2.33); if (w.t !== 2) box(g, DARK, L, .12, D + .03); }
  }
  for (const o of S.objs) if (ITEMS[o.i].wall && V.obj[o.id]) V.obj[o.id].visible = !wallCut(backEdge(o));
}
// ---------- Barang ----------
const dims = o => { const d = ITEMS[o.i]; return o.r % 2 ? [d.d, d.w] : [d.w, d.d]; };
const center = o => { const [w, d] = dims(o); return [o.x + w / 2, o.z + d / 2]; };
const RD = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // arah depan untuk r = 0..3
const local = (o, lx, lz) => { const [cx, cz] = center(o), a = o.r * Math.PI / 2; return [cx + lx * Math.cos(a) + lz * Math.sin(a), cz - lx * Math.sin(a) + lz * Math.cos(a)]; };
const backEdge = o => [`h:${o.x}:${o.z}`, `v:${o.x}:${o.z}`, `h:${o.x}:${o.z + 1}`, `v:${o.x + 1}:${o.z}`][o.r];
function putObj(o) {
  if (V.obj[o.id]) V.root.remove(V.obj[o.id]); const g = makeItem(o.i, o.c, o.s), [cx, cz] = center(o); g.position.set(cx, ITEMS[o.i].flat && !ITEMS[o.i].wall ? .004 : 0, cz); g.rotation.y = o.r * Math.PI / 2; g.userData.oid = o.id; V.root.add(g); V.obj[o.id] = g;
  const b = g.userData.bulb || g.userData.screen; if (b) b.material = b.material.clone(); if (ITEMS[o.i].wall) g.visible = !wallCut(backEdge(o));
}
function rebuildWorld() { for (const id in V.obj) V.root.remove(V.obj[id]); V.obj = {}; calcIndoor(); S.objs.forEach(putObj); paintGround(); buildWalls(true); calcOcc(); }

// ---------- Cahaya ----------
const SKY = [ // jam, langit, matahari, kuat matahari, langit-langit cahaya, kuat
  [0, '#142746', '#7f9cff', .55, '#6f86c9', 1.05], [4.8, '#1b2f52', '#7f9cff', .55, '#6f86c9', 1.05], [6, '#ffbf94', '#ffb27a', 1.5, '#ffdcc4', 1.2], [7.5, '#a8dff0', '#fff0d2', 2.5, '#ffffff', 1.5], [12, '#9adcf0', '#fff8ea', 2.9, '#ffffff', 1.6],
  [16, '#a9dcec', '#ffe9c0', 2.7, '#ffffff', 1.5], [17.6, '#ffb385', '#ff9a56', 2.3, '#ffd9c0', 1.3], [18.6, '#6a5590', '#c58ad0', .9, '#9b8fd0', 1.15], [20, '#142746', '#7f9cff', .55, '#6f86c9', 1.05], [24, '#142746', '#7f9cff', .55, '#6f86c9', 1.05]];
const cA = new T.Color(), cB = new T.Color();
function light(h) {
  let i = 0; while (SKY[i + 1][0] < h) i++; const a = SKY[i], b = SKY[i + 1], u = (h - a[0]) / (b[0] - a[0]), mix = n => cA.set(a[n]).lerp(cB.set(b[n]), u), wet = S.rain > 0 ? .55 : 1;
  const sky = mix(1).clone(); if (wet < 1) sky.lerp(cB.set('#7c8f9c'), .5); V.scene.background = sky; V.scene.fog.color.copy(sky); V.sun.color.copy(mix(2)); V.sun.intensity = lerp(a[3], b[3], u) * wet; V.hemi.color.copy(mix(4)); V.hemi.intensity = lerp(a[5], b[5], u);
  const day = clamp((h - 5.5) / 13, 0, 1), an = (day - .5) * 2.3; V.sun.position.set(9 - Math.sin(an) * 22, 9 + Math.cos(an) * 20, 8 + 13);
  const night = h < 6 || h > 17.7, power = S.power !== false; V.night = night; V.nightWin.emissive.set('#ffc46b'); V.nightWin.emissiveIntensity = night && !(S.black > 0) ? .95 : 0;
  let n = 0; for (const o of S.objs) { const g = V.obj[o.id], L = ITEMS[o.i].lamp; if (!g) continue; const on = night && power && !(S.black > 0); if (g.userData.bulb) g.userData.bulb.material.emissiveIntensity = on ? .9 : 0; if (L && on && n < 4) { const [x, z] = center(o), l = V.lamps[n++]; l.position.set(x, L, z); l.intensity = 9; } if (g.userData.screen) { const m = g.userData.screen.material, use = S.ppl.some(p => p.cur?.obj === o.id && p.cur.phase === 'do'); m.emissiveIntensity = use ? .8 : 0; if (use) m.emissive.setHSL((Math.floor(performance.now() / 900) * .27) % 1, .5, .6); } }
  while (n < 4) V.lamps[n++].intensity = 0;
}
// ---------- Kamera ----------
function camera(dt) {
  V.sx = lerp(V.sx ?? V.tx, V.tx, .18); V.sz = lerp(V.sz ?? V.tz, V.tz, .18); V.sy = lerp(V.sy ?? V.yaw, V.yaw, .16); V.sd = lerp(V.sd ?? V.dist, V.dist, .16); V.sp = lerp(V.sp ?? V.pitch, V.pitch, .16); V.sh = lerp(V.sh ?? 0, V.ty || 0, .16);
  const c = Math.cos(V.sp) * V.sd; V.cam.position.set(V.sx + Math.sin(V.sy) * c, V.sh + Math.sin(V.sp) * V.sd, V.sz + Math.cos(V.sy) * c); V.cam.lookAt(V.sx, V.sh, V.sz);
}
function resize() { const w = innerWidth, h = innerHeight; V.ren.setSize(w, h, false); V.cam.aspect = w / h; V.cam.fov = w < h ? 40 : 30; V.cam.clearViewOffset(); if (V.off) V.cam.setViewOffset(w, h, w * V.off[0], h * V.off[1], w, h); V.cam.updateProjectionMatrix(); }
const ray = new T.Raycaster(), ptr = new T.Vector2(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
const aim = (x, y) => { ptr.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(ptr, V.cam); };
function groundAt(x, y) { aim(x, y); const p = new T.Vector3(); return ray.ray.intersectPlane(plane, p) ? p : null; }
function hitAt(x, y, build) {
  aim(x, y); const hs = ray.intersectObjects([V.root], true);
  for (const h of hs) { let o = h.object, vis = true; while (o && o !== V.root) { if (!o.visible) vis = false; if (vis && o.userData.pid && !build) return { p: o.userData.pid }; if (vis && o.userData.cat && !build) return { cat: 1 }; if (vis && o.userData.oid) { const ob = S.objs.find(q => q.id === o.userData.oid); if (build || ITEMS[ob.i].acts.length) return { o: ob }; break; } o = o.parent; } }
  return null;
}
function screen(x, y, z) { const v = new T.Vector3(x, y, z).project(V.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }
