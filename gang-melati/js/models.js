// Model 3D: semua barang dan orang disusun dari bentuk dasar.
const T = THREE, matC = {}, geoC = {};
const mat = (c, o) => { const k = c + JSON.stringify(o || 0); return matC[k] || (matC[k] = new T.MeshLambertMaterial({ color: c, ...o })); };
const geo = (k, f) => geoC[k] || (geoC[k] = f());
function add(g, ge, c, x, y, z, o) {
  const m = new T.Mesh(ge, c.isMaterial ? c : mat(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m;
}
// kotak dengan y = sisi bawah, supaya mudah ditumpuk
const box = (g, c, w, h, d, x = 0, y = 0, z = 0, o) => add(g, geo(`b${w},${h},${d}`, () => new T.BoxGeometry(w, h, d)), c, x, y + h / 2, z, o);
const cyl = (g, c, r1, r2, h, x = 0, y = 0, z = 0, n = 16, o) => add(g, geo(`c${r1},${r2},${h},${n}`, () => new T.CylinderGeometry(r1, r2, h, n)), c, x, y + h / 2, z, o);
const sph = (g, c, r, x = 0, y = 0, z = 0, s, o) => { const m = add(g, geo('s' + r, () => new T.SphereGeometry(r, 18, 12)), c, x, y, z, o); if (s) m.scale.set(...s); return m; };
const legs = (g, c, w, d, h, t = .06) => { for (const x of [-1, 1]) for (const z of [-1, 1]) box(g, c, t, h, t, x * w, 0, z * d); };
const WOOD = '#9a6238', DARK = '#5c3a26', WHITE = '#f4f1ea', METAL = '#b9c0c4', LEAF = '#3f8f4a', LEAF2 = '#5fae55';
const leafGeo = () => geo('leaf', () => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.2, .45, 0, 1); s.quadraticCurveTo(-.2, .45, 0, 0); const q = new T.ShapeGeometry(s, 6), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getY(i) ** 2 * .45); q.computeVertexNormals(); return q; });
function leaves(g, n, len, wide, y, tilt, c = LEAF) {
  for (let i = 0; i < n; i++) { const m = add(g, leafGeo(), i % 2 ? c : LEAF2, 0, y, 0, { side: T.DoubleSide }); m.rotation.order = 'YXZ'; m.rotation.set(tilt + (i % 3) * .14, i * 6.283 / n * 1.02, 0); m.scale.set(wide, len, len); }
}
const glow = c => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0 });

const BUILD = {
  sofa(g, c) { box(g, DARK, 1.7, .1, .7, 0, .04); box(g, c, 1.8, .26, .78, 0, .12, .03); for (const x of [-.42, .42]) { box(g, c, .8, .12, .66, x, .34, .08); box(g, WHITE, .32, .3, .12, x * 1.45, .46, -.14).rotation.x = -.3; } box(g, c, 1.8, .56, .2, 0, .3, -.33); for (const x of [-.86, .86]) box(g, c, .16, .44, .8, x, .12, .02); },
  rotan(g, c) { cyl(g, '#d3a25c', .36, .26, .36, 0, 0, 0, 14); cyl(g, c, .33, .33, .08, 0, .36, 0, 18); const b = add(g, geo('rot', () => new T.CylinderGeometry(.42, .34, .5, 18, 1, true, Math.PI * .55, Math.PI * .9)), '#c8934d', 0, .62, .02, { side: T.DoubleSide }); b.castShadow = true; },
  tv(g, c) { box(g, WOOD, 1.7, .42, .5, 0, .06, -.1); for (const x of [-.42, .42]) box(g, c, .78, .3, .03, x, .12, .16); box(g, '#22262c', .4, .06, .22, 0, .48, -.1); box(g, '#1b1e23', 1.34, .78, .08, 0, .54, -.12); const s = new T.Mesh(geo('tvs', () => new T.PlaneGeometry(1.24, .68)), glow('#31404c')); s.position.set(0, .93, -.075); g.add(s); g.userData.screen = s; },
  radio(g, c) { legs(g, WOOD, .28, .18, .5); box(g, WOOD, .7, .06, .5, 0, .5); box(g, c, .56, .3, .2, 0, .56); for (const x of [-.16, .16]) { const m = cyl(g, '#2a2a2e', .09, .09, .03, x, .69, .1); m.rotation.x = Math.PI / 2; } const a = cyl(g, METAL, .01, .01, .4, .2, .84, 0, 6); a.rotation.z = -.4; },
  meja(g, c) { legs(g, DARK, .82, .32, .66, .08); box(g, WOOD, 1.86, .07, .86, 0, .66); box(g, c, .5, .012, .87, 0, .73); cyl(g, WHITE, .16, .1, .1, 0, .74); sph(g, '#e9a820', .07, -.04, .86, .02); sph(g, '#d9483b', .07, .06, .86, -.02); },
  kursi(g, c) { legs(g, WOOD, .2, .2, .42, .05); box(g, c, .48, .06, .48, 0, .4); for (const x of [-.2, .2]) box(g, WOOD, .05, .5, .05, x, .44, -.21); box(g, c, .46, .2, .05, 0, .7, -.21); },
  kulkas(g, c) { box(g, c === ACC[5] ? WHITE : c, .8, 1.7, .74, 0, .04, -.06); box(g, '#2b2f38', .8, .02, .75, 0, 1.12, -.055); for (const y of [.62, 1.24]) box(g, METAL, .04, .32, .05, -.3, y, .33); box(g, '#f2b632', .12, .14, .01, .14, 1.36, .315); },
  kompor(g, c) { box(g, WHITE, .92, .8, .8, 0, 0, -.06); box(g, '#33383f', .92, .05, .8, 0, .8, -.06); box(g, '#22262c', .64, .36, .02, 0, .2, .345); box(g, METAL, .6, .03, .05, 0, .62, .36); for (const x of [-.22, .22]) cyl(g, '#111', .15, .15, .03, x, .85, -.06); cyl(g, c, .17, .13, .13, .22, .88, -.06); const w = cyl(g, '#3a3a3a', .2, .1, .09, -.22, .88, -.06); g.userData.pan = w; box(g, '#222', .05, .03, .3, -.22, .93, .2); },
  konter(g, c) { box(g, c, .98, .78, .76, 0, 0, -.08); box(g, WHITE, 1, .07, .84, 0, .78, -.06); box(g, METAL, .3, .03, .03, 0, .6, .31); cyl(g, WOOD, .07, .06, .2, -.28, .85, -.2); box(g, WOOD, .34, .03, .24, .18, .85, 0); },
  bakcuci(g, c) { box(g, c, .98, .78, .76, 0, 0, -.08); box(g, WHITE, 1, .07, .84, 0, .78, -.06); box(g, '#8d979c', .56, .02, .42, 0, .845, -.02); cyl(g, METAL, .02, .02, .28, 0, .85, -.32, 8); box(g, METAL, .03, .03, .2, 0, 1.12, -.22); },
  kasur(g, c) { box(g, WOOD, .92, .26, 1.92, 0, .06); box(g, DARK, .96, .85, .08, 0, 0, -.94); box(g, WHITE, .86, .16, 1.84, 0, .32); box(g, c, .9, .08, 1.24, 0, .43, .3); box(g, '#fffdf7', .6, .12, .34, 0, .48, -.66); },
  kasur2(g, c) { box(g, DARK, 1.9, .3, 1.92, 0, .05); box(g, WOOD, 1.96, 1.05, .1, 0, 0, -.93); box(g, WHITE, 1.82, .18, 1.84, 0, .34); box(g, c, 1.88, .1, 1.24, 0, .46, .3); box(g, WHITE, 1.88, .11, .16, 0, .46, -.28); for (const x of [-.45, .45]) box(g, '#fffdf7', .66, .14, .36, x, .52, -.66); },
  lemari(g, c) { box(g, WOOD, .94, 1.85, .62, 0, .04, -.14); for (const x of [-.23, .23]) { box(g, c, .42, 1.62, .03, x, .16, .18); sph(g, '#e9c25a', .03, x * .3, .95, .21); } box(g, DARK, 1, .07, .68, 0, 1.88, -.14); },
  toilet(g) { box(g, WHITE, .5, .46, .22, 0, .4, -.34); box(g, METAL, .1, .02, .06, 0, .86, -.34); cyl(g, WHITE, .2, .15, .34, 0, 0, .02); const b = cyl(g, WHITE, .27, .2, .12, 0, .3, .04); b.scale.z = 1.15; const l = cyl(g, '#dfe7ea', .22, .22, .02, 0, .41, .04); l.scale.z = 1.15; },
  bak(g, c) { box(g, c, .92, .74, .56, 0, 0, -.2); box(g, '#fff', .96, .05, .6, 0, .72, -.2); box(g, '#6fc6dc', .78, .02, .42, 0, .765, -.2); cyl(g, '#e8356d', .1, .08, .11, .2, .78, -.12); box(g, '#e8356d', .03, .03, .22, .2, .85, .06); cyl(g, METAL, .025, .025, .5, -.3, .74, -.44, 8); box(g, METAL, .04, .04, .16, -.3, 1.2, -.38); box(g, '#cfe3e6', .9, .02, .36, 0, 0, .28); },
  bathtub(g, c) { box(g, c, .9, .5, 1.86, 0, .04); box(g, WHITE, .96, .07, 1.92, 0, .52); box(g, '#8fd6e6', .74, .02, 1.66, 0, .585); for (let i = 0; i < 9; i++) sph(g, '#fff', .09, Math.sin(i * 2.4) * .28, .61, Math.cos(i * 1.7) * .6); cyl(g, METAL, .025, .025, .3, 0, .58, -.86, 8); },
  wastafel(g, c) { cyl(g, WHITE, .1, .15, .7, 0, 0, -.2); const b = cyl(g, WHITE, .32, .2, .16, 0, .68, -.14); b.scale.z = .8; cyl(g, '#9ed4df', .24, .24, .01, 0, .835, -.14).scale.z = .8; cyl(g, METAL, .02, .02, .18, 0, .84, -.34, 8); box(g, c, .56, .7, .04, 0, 1.12, -.46); box(g, '#cfe9ef', .48, .62, .02, 0, 1.16, -.435); },
  buku(g, c) { box(g, WOOD, .94, 1.75, .06, 0, 0, -.42); for (const x of [-.45, .45]) box(g, WOOD, .05, 1.75, .36, x, 0, -.26); const cs = [c, '#1f7a8c', '#e9a820', '#f4f1ea', '#7b4f9d', '#d9483b', '#2b2f38']; for (let r = 0; r < 5; r++) { box(g, WOOD, .9, .04, .36, 0, r * .425, -.26); if (r < 4) for (let i = 0; i < 9; i++) if ((i * 7 + r * 3) % 11) box(g, cs[(i * 5 + r * 3) % 7], .07, .25 + (i * r % 3) * .035, .22, -.36 + i * .088, r * .425 + .04, -.24); } },
  komputer(g, c) { legs(g, METAL, .42, .3, .66, .05); box(g, WOOD, .96, .06, .74, 0, .66, -.08); box(g, '#22262c', .62, .4, .04, 0, .86, -.3); box(g, '#22262c', .08, .16, .06, 0, .72, -.3); const s = new T.Mesh(geo('pcs', () => new T.PlaneGeometry(.56, .34)), glow('#31404c')); s.position.set(0, 1.06, -.275); g.add(s); g.userData.screen = s; box(g, WHITE, .42, .02, .15, 0, .72, .02); box(g, c, .14, .34, .34, .36, .06, -.14); cyl(g, c, .05, .04, .1, -.38, .72, 0); },
  kanvas(g, c) { for (const x of [-.26, .26]) { const l = box(g, WOOD, .05, 1.55, .05, x, 0, .02); l.rotation.z = -x * .42; } const b = box(g, WOOD, .05, 1.5, .05, 0, 0, -.28); b.rotation.x = .2; box(g, WOOD, .7, .05, .12, 0, .62, .06); const k = box(g, WHITE, .72, .62, .04, 0, .67, .08); k.rotation.x = -.08; sph(g, c, .14, -.12, .98, .09, [1, 1, .15]); sph(g, '#1f7a8c', .11, .14, .86, .1, [1.4, .8, .15]); sph(g, '#e9a820', .07, .16, 1.13, .08, [1, 1, .15]); },
  gitar(g, c) { box(g, DARK, .4, .05, .3, 0, 0, 0); const q = new T.Group(); q.position.set(0, .06, .02); q.rotation.x = -.16; g.add(q); sph(q, c, .23, 0, .22, 0, [1, .95, .3]); sph(q, c, .17, 0, .5, 0, [1, 1, .4]); cyl(q, '#1c1410', .07, .07, .02, 0, .38, .07).rotation.x = Math.PI / 2; box(q, DARK, .07, .6, .04, 0, .6, .05); box(q, DARK, .12, .17, .05, 0, 1.18, .05); },
  matras(g, c) { box(g, c, .74, .035, 1.8, 0, .005); box(g, WHITE, .6, .006, .05, 0, .04, .7); const d = cyl(g, '#33383f', .025, .025, .3, .36, .06, -.6, 8); d.rotation.z = 1.57; for (const x of [.24, .48]) { const w = cyl(g, '#33383f', .08, .08, .06, x, .05, -.6); w.rotation.z = 1.57; } },
  cermin(g, c) { box(g, DARK, .6, .05, .4, 0, 0, -.1); const m = box(g, c, .62, 1.6, .06, 0, .05, -.14); m.rotation.x = -.05; const k = box(g, '#d4eef2', .5, 1.46, .02, 0, .12, -.1); k.rotation.x = -.05; },
  petak(g, c, s) { box(g, WOOD, .94, .2, .94); box(g, s?.wet > 0 ? '#4a2f20' : '#7a5236', .84, .02, .84, 0, .2); const st = !s?.plant ? 0 : s.grow >= 1 ? 3 : s.grow > .4 ? 2 : 1; if (st) for (const x of [-.22, .22]) for (const z of [-.22, .22]) { const h = [0, .14, .34, .46][st]; cyl(g, '#4c7a45', .015, .02, h, x, .2, z, 6); sph(g, LEAF, .06 + h * .22, x, .22 + h, z, [1, .8, 1]); if (st > 2) for (let i = 0; i < 4; i++) { const p = add(g, geo('cb', () => new T.ConeGeometry(.026, .16, 7)), '#e0221c', x + Math.sin(i * 1.6) * .15, .2 + h - .02, z + Math.cos(i * 1.6) * .15); p.rotation.x = Math.PI; } } },
  kolam(g) { cyl(g, '#9c9a92', .97, 1, .24, 0, 0, 0, 22); const w = cyl(g, '#3f9fb8', .8, .8, .02, 0, .235, 0, 22); w.castShadow = false; for (let i = 0; i < 12; i++) sph(g, i % 2 ? '#8b8a84' : '#b3b0a6', .16, Math.sin(i * .5236) * .9, .24, Math.cos(i * .5236) * .9, [1.1, .6, .9]); const f = g.userData.fish = new T.Group(); f.position.y = .26; g.add(f); ['#f2762e', '#f4f1ea', '#e9a820'].forEach((c, i) => { const a = i * 2.1, q = sph(f, c, .09, Math.sin(a) * .45, 0, Math.cos(a) * .45, [.5, .25, 1.4]); q.rotation.y = a + 1.57; }); cyl(g, LEAF, .16, .16, .01, .4, .26, .3, 9); sph(g, '#f5a9c4', .05, .4, .3, .3); },
  ayunan(g, c) { for (const x of [-.86, .86]) for (const z of [-.3, .3]) { const p = box(g, WOOD, .07, 1.95, .07, x, 0, z * .7); p.rotation.x = -z * .6; } box(g, WOOD, 1.9, .09, .09, 0, 1.88, 0); const q = g.userData.swing = new T.Group(); q.position.y = 1.88; g.add(q); for (const x of [-.38, .38]) box(q, '#e8dcc0', .025, 1.48, .025, x, -1.48, 0); box(q, c, .9, .06, .36, 0, -1.5, 0); },
  bangku(g, c) { for (const x of [-.72, .72]) { box(g, '#33383f', .07, .42, .42, x, 0, 0); box(g, '#33383f', .07, .5, .06, x, .4, -.22); } for (const z of [-.14, .02, .18]) box(g, c, 1.8, .05, .13, 0, .41, z); for (const y of [.56, .74]) box(g, c, 1.8, .13, .05, 0, y, -.22); },
  pisang(g) { cyl(g, '#8a9a52', .11, .17, 1.5, 0, 0, 0, 10); leaves(g, 8, 1.35, 1.5, 1.45, .5); for (let i = 0; i < 7; i++) sph(g, '#f0cb3a', .06, .17 + Math.sin(i) * .06, 1.22 - i * .035, .1 + Math.cos(i) * .07, [.8, 1.6, .8]); },
  melati(g) { for (const [x, z, r] of [[0, 0, .34], [.22, .14, .24], [-.22, .1, .26], [.05, -.24, .25]]) sph(g, x ? LEAF : LEAF2, r, x, r * .85, z); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .18 + (i % 4) * .08; sph(g, '#fffef5', .042, Math.sin(a) * r * 1.05, .62 - r * .55, Math.cos(a) * r * 1.05); } },
  lampu(g, c) { cyl(g, DARK, .17, .19, .05); cyl(g, METAL, .02, .02, 1.4, 0, .05, 0, 8); const m = glow('#ffe6b0'); m.color.set(c); const s = cyl(g, m, .15, .27, .32, 0, 1.4); g.userData.bulb = s; },
  lampion(g, c) { box(g, '#33383f', .1, .9, .1); box(g, '#33383f', .26, .04, .26, 0, .9); const s = box(g, glow('#ffe0a0'), .2, .26, .2, 0, .94); g.userData.bulb = s; cyl(g, c, .04, .24, .14, 0, 1.2, 0, 4).rotation.y = .785; },
  tanaman(g, c) { cyl(g, c, .23, .16, .36); cyl(g, '#4a2f20', .2, .2, .01, 0, .355); leaves(g, 9, .85, 1, .34, .28); },
  karpet(g, c) { box(g, c, 1.9, .018, 1.9, 0, .004); box(g, '#f4e6c8', 1.62, .005, 1.62, 0, .021); box(g, c, 1.46, .005, 1.46, 0, .025); for (let i = 0; i < 9; i++) { const m = box(g, i % 2 ? '#2b2f38' : '#e9a820', .26, .005, .26, (i % 3 - 1) * .46, .03, (Math.floor(i / 3) - 1) * .46); m.rotation.y = .785; } },
  lukisan(g, c) { box(g, DARK, .84, .64, .05, 0, 1.2, -.42); box(g, '#f8d9a0', .74, .54, .02, 0, 1.25, -.39); sph(g, c, .1, .16, 1.62, -.385, [1, 1, .1]); const m = add(g, geo('gn', () => new T.ConeGeometry(.27, .32, 3)), '#1f7a8c', -.1, 1.41, -.385); m.scale.z = .06; box(g, '#4c7a45', .74, .09, .01, 0, 1.25, -.375); },
  jam(g, c) { const a = cyl(g, c, .24, .24, .05, 0, 1.55, -.42, 24); a.rotation.x = 1.571; const b = cyl(g, WHITE, .2, .2, .02, 0, 1.565, -.385, 24); b.rotation.x = 1.571; box(g, '#222', .02, .13, .01, 0, 1.575, -.365); box(g, '#222', .1, .02, .01, .04, 1.565, -.365); },
};
function makeItem(id, c = 0, s) { const g = new T.Group(); BUILD[id](g, ACC[c % ACC.length], s); return g; }

// ---------- Orang ----------
function makePerson(k) {
  const root = new T.Group(), tilt = new T.Group(), hip = new T.Group(); root.add(tilt); tilt.add(hip); hip.position.y = .64;
  const skin = SKIN[k.skin], P = { root, tilt, hip };
  const limb = (parent, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const cap = (g, c, r, l) => { const m = add(g, geo(`k${r},${l}`, () => new T.CapsuleGeometry(r, l, 4, 12)), c, 0, -l / 2, 0); return m; };
  const pants = k.bot === 'celana' ? k.botc : skin;
  for (const s of ['L', 'R']) {
    const x = s === 'L' ? .11 : -.11, u = P['leg' + s] = limb(hip, x, 0, 0); cap(u, pants, .092, .27);
    const w = P['knee' + s] = limb(u, 0, -.3, 0); cap(w, pants, .078, .2); sph(w, '#3a2c28', .1, 0, -.29, .045, [.85, .55, 1.4]);
    const a = P['arm' + s] = limb(hip, s === 'L' ? .25 : -.25, .47, 0); cap(a, k.topc, .072, .14); const f = P['fore' + s] = limb(a, 0, -.21, 0); cap(f, skin, .055, .16); sph(f, skin, .068, 0, -.22, 0);
  }
  const t = add(hip, geo('torso', () => new T.CapsuleGeometry(.2, .26, 6, 16)), k.topc, 0, .24, 0); t.scale.set(1.05, 1, .8);
  if (k.bot !== 'celana') { const long = k.bot === 'sarung' ? .52 : .4, sk = P.skirt = limb(hip, 0, .1, 0); add(sk, geo('sk' + long, () => new T.CylinderGeometry(.2, long > .5 ? .25 : .31, long, 18)), k.botc, 0, -long / 2, 0); if (long > .5) for (const y of [-.14, -.3, -.44]) add(sk, geo('sb', () => new T.CylinderGeometry(.252, .256, .025, 18)), '#e9e2cf', 0, y, 0).scale.set(.87 - y * .22, 1, .87 - y * .22); }
  else add(hip, geo('pel', () => new T.SphereGeometry(.205, 16, 10)), k.botc, 0, .03, 0).scale.set(1.02, .7, .82);
  const h = P.head = limb(hip, 0, .62, 0); cyl(h, skin, .065, .075, .12, 0, -.09); sph(h, skin, .25, 0, .2, 0, [1, 1.03, .96]);
  for (const x of [-.085, .085]) { sph(h, '#fff', .042, x, .21, .212, [.9, 1.15, .5]); const e = sph(h, '#241713', .029, x, .208, .234, [.9, 1.2, .5]); (P.eyes ||= []).push(e); sph(h, '#e58f7d', .035, x * 1.75, .14, .195, [1, .6, .3]); }
  sph(h, skin, .03, 0, .165, .245); P.mouth = sph(h, '#9c3f3a', .035, 0, .098, .226, [1.2, .35, .4]);
  const hc = k.hairc, hc2 = mat(hc);
  const cp = (r, open, rx) => { const m = add(h, geo('cap' + r + open, () => new T.SphereGeometry(r, 22, 14, 0, 6.2832, 0, Math.PI * open)), new T.MeshLambertMaterial({ color: hc, side: T.DoubleSide }), 0, .215, -.012); m.rotation.x = rx; return m; };
  if (k.hair === 'hijab') { cp(.285, .69, -1.0); cp(.28, .5, -1.25); const s = add(h, geo('hj', () => new T.CylinderGeometry(.17, .3, .3, 20)), hc2, 0, -.07, -.01); s.scale.z = .85; }
  else {
    for (const x of [-.245, .245]) sph(h, skin, .05, x, .19, -.01, [.5, 1, .8]);
    if (k.hair !== 'ikal') cp(.272, .56, -.42);
    if (k.hair === 'pendek') sph(h, hc2, .11, .07, .43, .12, [1.6, .6, .9]);
    if (k.hair === 'panjang') { const m = add(h, geo('lg', () => new T.CapsuleGeometry(.2, .3, 4, 14)), hc2, 0, .02, -.12); m.scale.set(1.18, 1, .6); }
    if (k.hair === 'cepol') sph(h, hc2, .13, 0, .5, -.12);
    if (k.hair === 'ikal') for (let i = 0; i < 20; i++) { const a = i * 2.4, y = 1 - i / 15, r = Math.sqrt(Math.max(0, 1 - y * y)), z = Math.cos(a) * r; if (z > .5 && y < .6) continue; sph(h, hc2, .11, Math.sin(a) * r * .23, .23 + y * .23, z * .23 - .02); }
    if (k.hair === 'peci') { const m = cyl(h, '#1c1c22', .235, .25, .17, 0, .33, -.02, 22); m.rotation.x = -.1; }
  }
  const pr = P.props = limb(P.foreR, 0, -.24, .06);
  P.prop = {}; const mk = (n, f) => { const g = new T.Group(); f(g); g.visible = false; pr.add(g); P.prop[n] = g; };
  mk('eat', g => cyl(g, WHITE, .13, .07, .08, .1, 0, .06)); mk('cook', g => box(g, WOOD, .03, .03, .34, 0, 0, .12)); mk('paint', g => box(g, WOOD, .02, .02, .26, 0, 0, .12)); mk('garden', g => { cyl(g, '#19a3a3', .09, .09, .16, 0, -.1, .08); });
  const bg = P.big = {}; const mb = (n, f) => { const g = new T.Group(); f(g); g.visible = false; hip.add(g); bg[n] = g; };
  mb('read', g => { for (const x of [-1, 1]) { const m = box(g, '#d9483b', .17, .02, .24, x * .08, .3, .36); m.rotation.set(.7, 0, x * .2); } });
  mb('guitar', g => { sph(g, '#c98d42', .2, -.05, .14, .24, [1.15, .9, .35]); const n = box(g, DARK, .6, .05, .04, .36, .24, .25); n.rotation.z = .3; });
  mb('wash', g => { const m = new T.MeshLambertMaterial({ color: '#c8effa', transparent: true, opacity: .8 }); for (let i = 0; i < 16; i++) { const d = sph(g, m, .04, Math.sin(i * 2.4) * .3, 0, Math.cos(i * 2.4) * .3); d.castShadow = false; } });
  const hit = new T.Mesh(geo('hit', () => new T.CylinderGeometry(.38, .38, 1.8, 8)), geo('hitm', () => new T.MeshBasicMaterial({ visible: false }))); hit.position.y = .9; tilt.add(hit);
  root.userData.m = P; return P;
}
// Pose: menghitung sudut sendi dari nama pose + waktu
function animate(P, pose, t, talk) {
  const R = { y: 0, tx: 0, ll: 0, lr: 0, kl: 0, kr: 0, al: .06, ar: .06, zl: .12, zr: .12, fl: -.15, fr: -.15, hx: 0, hy: 0, by: 0, bx: 0 }, s = Math.sin;
  switch (pose) {
    case 'walk': { const a = s(t * 9); R.ll = a * .65; R.lr = -a * .65; R.kl = Math.max(0, -s(t * 9 - 1)) * .9; R.kr = Math.max(0, s(t * 9 - 1)) * .9; R.al = -a * .55; R.ar = a * .55; R.fl = R.fr = -.4; R.y = Math.abs(s(t * 9)) * .035; break; }
    case 'sit': R.ll = R.lr = -1.5; R.kl = R.kr = 1.45; R.y = -.54; R.al = R.ar = -.45; R.fl = R.fr = -.6; R.hy = s(t * .6) * .25; break;
    case 'swing': R.ll = R.lr = -1.45; R.kl = R.kr = 1.1 + s(t * 2) * .5; R.y = -.54; R.al = R.ar = -.5; R.fl = R.fr = -1.6; R.bx = s(t * 2) * .2; break;
    case 'soak': R.ll = R.lr = -1.5; R.kl = R.kr = .1; R.y = -.54; R.al = R.ar = .3; R.zl = R.zr = .8; R.hx = -.25; break;
    case 'lie': R.tx = -Math.PI / 2; R.al = R.ar = 0; R.zl = R.zr = .15; R.y = 0; R.hx = .12; break;
    case 'eat': R.ar = -.75; R.fr = -1.5 - Math.max(0, s(t * 4)) * .5; R.al = -.6; R.fl = -1.5; R.hx = .15; break;
    case 'cook': R.ar = -.95 + s(t * 6) * .12; R.fr = -.6 + s(t * 6 + 1) * .3; R.al = -.6; R.fl = -.9; R.hx = .28; R.by = s(t * 3) * .06; break;
    case 'use': case 'type': R.ar = -.95 + s(t * (pose === 'type' ? 14 : 4)) * .06; R.al = -.95 - s(t * (pose === 'type' ? 13 : 4)) * .06; R.fl = R.fr = -.6; R.hx = .1; break;
    case 'wash': R.al = -2.5 + s(t * 5) * .25; R.ar = -2.5 - s(t * 5) * .25; R.fl = R.fr = -1.2; R.by = s(t * 2) * .3; break;
    case 'dance': { const b = s(t * 6); R.y = Math.abs(b) * .07; R.by = s(t * 3) * .5; R.al = -1.6 + b * .8; R.ar = -1.6 - b * .8; R.zl = R.zr = .5; R.fl = R.fr = -.9; R.ll = b * .3; R.lr = -b * .3; R.kl = R.kr = .25; R.hx = b * .12; break; }
    case 'gym': { const b = (s(t * 5) + 1) / 2; R.y = -b * .2; R.ll = R.lr = -b * 1.05; R.kl = R.kr = b * 1.9; R.al = R.ar = -1.5 - (1 - b) * 1.4; R.fl = R.fr = -.1; break; }
    case 'read': R.al = R.ar = -.8; R.fl = R.fr = -1; R.zl = R.zr = -.1; R.hx = .32; break;
    case 'guitar': R.al = -.8; R.fl = -1.2; R.zl = .5; R.ar = -.35; R.fr = -1.3 + s(t * 9) * .22; R.hx = .15; R.by = s(t * 2.2) * .12; break;
    case 'paint': R.ar = -1.35 + s(t * 2) * .25; R.zr = .1 + s(t * 1.3) * .2; R.fr = -.35; R.al = -.3; R.fl = -1; break;
    case 'garden': R.bx = .55; R.ll = R.lr = -.75; R.kl = R.kr = 1.0; R.y = -.1; R.ar = -.9 + s(t * 3) * .2; R.al = -.7; R.hx = .1; break;
    case 'talk': R.ar = -.7 + s(t * 3.2) * .35; R.fr = -1 + s(t * 4) * .4; R.al = -.2 + s(t * 2.1) * .2; R.fl = -.7; R.hy = s(t * 1.7) * .15; R.hx = s(t * 3) * .06; break;
    default: R.hy = s(t * .5) * .3; R.y = s(t * 1.8) * .006;
  }
  if (P.sit) { R.ll = R.lr = -1.5; R.kl = R.kr = 1.45; R.y = -.54; }
  const L = .22, k = (o, p, v) => { o[p] += (v - o[p]) * L; };
  k(P.tilt.rotation, 'x', R.tx); k(P.tilt.position, 'y', R.y); k(P.hip.rotation, 'x', R.bx); k(P.hip.rotation, 'y', R.by);
  k(P.legL.rotation, 'x', R.ll - R.bx * .6); k(P.legR.rotation, 'x', R.lr - R.bx * .6); k(P.kneeL.rotation, 'x', R.kl); k(P.kneeR.rotation, 'x', R.kr);
  k(P.armL.rotation, 'x', R.al); k(P.armR.rotation, 'x', R.ar); k(P.armL.rotation, 'z', R.zl); k(P.armR.rotation, 'z', -R.zr);
  k(P.foreL.rotation, 'x', R.fl); k(P.foreR.rotation, 'x', R.fr); k(P.head.rotation, 'x', R.hx); k(P.head.rotation, 'y', R.hy);
  if (P.skirt) k(P.skirt.rotation, 'x', (R.ll + R.lr) / 2 * .85);
  const blink = pose === 'lie' || (t % 3.7) < .12; for (const e of P.eyes) e.scale.y = blink ? .15 : 1.2;
  P.mouth.scale.y = talk ? .35 + Math.abs(s(t * 11)) * .9 : .35;
  for (const n in P.prop) P.prop[n].visible = n === pose; for (const n in P.big) P.big[n].visible = n === pose;
  if (pose === 'wash') P.big.wash.children.forEach((d, i) => d.position.y = .9 - ((t * 1.6 + i * .37) % 1.5));
}
function makeCat() {
  const g = new T.Group(), o = '#e59a4a'; const b = add(g, geo('cb1', () => new T.CapsuleGeometry(.12, .24, 4, 12)), o, 0, .24, 0); b.rotation.x = 1.571;
  sph(g, '#fbf0dc', .1, 0, .2, .1); sph(g, o, .13, 0, .38, .25); for (const x of [-.07, .07]) { add(g, geo('ce', () => new T.ConeGeometry(.045, .09, 4)), o, x, .51, .25); sph(g, '#1c1410', .018, x * .8, .4, .368); }
  sph(g, '#e8356d', .014, 0, .365, .38); const L = []; for (const x of [-.07, .07]) for (const z of [-.12, .13]) L.push(box(g, '#fbf0dc', .05, .16, .05, x, 0, z)); const t = cyl(g, o, .022, .03, .32, 0, .28, -.22, 8); t.rotation.x = -.5;
  const h = new T.Mesh(geo('chit', () => new T.SphereGeometry(.36, 8, 6)), geo('hitm', () => new T.MeshBasicMaterial({ visible: false }))); h.position.y = .3; g.add(h); g.userData = { L, t }; return g;
}
// ---------- Potret & gambar katalog ----------
const thumbs = (() => {
  let r, sc, cam; const cache = {};
  const init = () => { r = new T.WebGLRenderer({ alpha: true, antialias: true }); r.setSize(144, 144, false); sc = new T.Scene(); sc.add(new T.HemisphereLight('#fff', '#d8c7b0', 2.1)); const d = new T.DirectionalLight('#fff', 2.2); d.position.set(3, 6, 5); sc.add(d); cam = new T.PerspectiveCamera(24, 1, .1, 50); };
  const shot = o => { sc.add(o); r.render(sc, cam); const u = r.domElement.toDataURL(); sc.remove(o); return u; };
  return {
    item(id, c = 0) { const k = id + c; if (cache[k]) return cache[k]; if (!r) init(); const g = makeItem(id, c, { plant: 1, grow: 1 }), b = new T.Box3().setFromObject(g), s = b.getBoundingSphere(new T.Sphere()); const D = s.radius / Math.sin(.2) * .92; cam.position.copy(s.center).add(new T.Vector3(.55, .5, .85).normalize().multiplyScalar(D)); cam.lookAt(s.center); return cache[k] = shot(g); },
    face(look) { const k = JSON.stringify(look); if (cache[k]) return cache[k]; if (!r) init(); const p = makePerson(look); for (let i = 0; i < 30; i++) animate(p, 'x', 1); cam.position.set(.7, 1.62, 2.5); cam.lookAt(0, 1.4, 0); return cache[k] = shot(p.root); },
  };
})();
