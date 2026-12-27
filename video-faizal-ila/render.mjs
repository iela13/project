// node render.mjs <workdir> <out.mp4|still:t1,t2> [bahagian n]
import { createRequire } from 'module'; import fs from 'fs'; import { spawn } from 'child_process';
const { chromium } = createRequire(import.meta.url)('playwright');
const [S, out, part = 0, n = 1] = process.argv.slice(2); const TL = JSON.parse(fs.readFileSync(S + '/timeline.json')), FPS = 30;
const layers = {}; for (let i = 1; i < 10; i++) layers['s' + i] = JSON.parse(fs.readFileSync(`${S}/L/s${i}.json`));
const b64 = f => 'data:font/woff2;base64,' + fs.readFileSync(new URL('./fonts/' + f, import.meta.url)).toString('base64');
const br = await chromium.launch(), pg = await br.newPage();
await pg.route('**/*', r => { const u = new URL(r.request().url()).pathname; return u === '/' ? r.fulfill({ contentType: 'text/html', body: '<canvas id=c width=1080 height=1920></canvas>' }) : r.fulfill({ path: S + '/L' + u, contentType: 'image/png' }); });
await pg.goto('http://local.test/');
await pg.evaluate(async ({ TL, layers, gv, fr }) => {
  for (const [f, u] of [['GV', gv], ['FR', fr]]) document.fonts.add(await new FontFace(f, `url(${u})`).load());
  const load = async s => createImageBitmap(await (await fetch('/' + s)).blob());
  const im = {}; await Promise.all(Object.values(layers).flat().flatMap(l => [l.src, l.blink]).filter(Boolean).map(async s => { im[s] = await load(s); }));
  const cv = document.getElementById('c'), X = cv.getContext('2d'); X.imageSmoothingQuality = 'high';
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), io = x => (x = cl(x), x * x * (3 - 2 * x)), back = x => { x = cl(x); const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
  const rnd = s => { const x = Math.sin(s * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  // butiran kertas
  const gr = mk(256, 256), gx = gr.getContext('2d'), gd = gx.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = 128 + (rnd(i) - .5) * 90; gd.data.set([v, v, v, 255], i * 4); } gx.putImageData(gd, 0, 0);
  const gpat = X.createPattern(gr, 'repeat');
  const CAM = { s1: [1.02, 1.13, 0, 0, 30, -10], s2: [1.12, 1.03, -18, 14, 0, 0], s3: [1.0, 1.1, 0, 0, 14, -8], s4: [1.0, 1.03, -14, -14, 24, -24], s5: [1.04, 1.06, 26, -26, 0, 0], s6: [1.11, 1.02, 20, -8, 10, 0], s7: [1.02, 1.12, -10, 10, -12, 12], s8: [1.0, 1.06, 10, -12, 14, -4], s9: [1.0, 1.12, 0, 0, 16, 0] };
  const heartP = (c, x, y, s, col, a) => { c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a; c.fillStyle = col; c.shadowColor = '#3a242055'; c.shadowBlur = 8; c.shadowOffsetY = 4; c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-26, -4, -17, -24, -5, -20); c.bezierCurveTo(-1, -19, 0, -14, 0, -12); c.bezierCurveTo(0, -14, 1, -19, 5, -20); c.bezierCurveTo(17, -24, 26, -4, 0, 14); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff6e6'; c.stroke(); c.restore(); };
  const spark = (c, x, y, s, a) => { c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a; c.fillStyle = '#fff1b8'; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 3 : 14, g = i * Math.PI / 4; c.lineTo(Math.sin(g) * r, -Math.cos(g) * r); } c.fill(); c.restore(); };
  const floatHearts = (c, t, x, y, n, from) => { for (let i = 0; i < n; i++) { const q = (t - from - i * .55); if (q < 0) continue; const u = (q % 2.8) / 2.8; heartP(c, x + (rnd(i) - .5) * 190 + Math.sin(u * 6 + i) * 14, y - u * 170, 1.0 + rnd(i + 5) * .7, i % 2 ? '#ef6f86' : '#f7a3b0', Math.sin(u * Math.PI) * .95); } };
  const HE = { s2: [480, 330, 3, 6.2], s4: [110, 780, 4, 1.8], s6: [360, 420, 3, 2.8], s7: [370, 340, 3, 5.8], s8: [566, 190, 5, 11.1], s9: [360, 440, 6, .5] };
  // lukis babak pada masa setempat t (unit 720x1280)
  const scene = (c, id, t, d, still) => {
    const K = CAM[id], u = still ? .5 : cl(t / d), e = u * .6 + io(u) * .4;
    const z = K[0] + (K[1] - K[0]) * e, dx = K[2] + (K[3] - K[2]) * e, dy = K[4] + (K[5] - K[4]) * e;
    layers[id].forEach((l, i) => {
      if (still && l.out) return; if (l.out && t > l.out + .4) return; if (l.pop != null && t < l.pop && !still) return;
      c.save(); const zz = 1 + (z - 1) * (.35 + .75 * l.z) + .012; c.translate(360 + dx * l.z, 640 + dy * l.z); c.scale(zz, zz); c.translate(-360, -640);
      if (l.drift) c.translate(Math.sin(t * .35 + i) * l.drift, 0); if (l.move) c.translate(l.move * (u - .5) * 3, 0);
      const px = l.px ?? 360, py = l.py ?? 640;
      if (l.sway) { c.translate(px, py); c.rotate(Math.sin(t * 1.7 + i * 1.9) * l.sway * .017); const b = Math.sin(t * 2.4 + i) * .004; c.scale(1 - b, 1 + b); c.translate(-px, -py); }
      if (l.pop != null && !still) { let s = back((t - l.pop) / .42); if (l.out) s *= 1 - io((t - l.out) / .4); s *= 1 + Math.sin((t - l.pop) * 3) * .008; if (s <= .01) { c.restore(); return; } c.translate(px, py); c.scale(s, s); c.translate(-px, -py); }
      if (l.grow != null) { const s = still ? 1 : l.slow ? io((t - l.grow) / 3) : back((t - l.grow) / .5); if (s <= .005) { c.restore(); return; } c.translate(px, py); c.scale(1, s); c.translate(-px, -py); }
      const bl = l.blink && !still && ((t + i * .83) % 3.1) > 2.96; c.drawImage(im[bl ? l.blink : l.src], -80, -100, 880, 1480); c.restore();
    });
    if (still) return; const h = HE[id]; if (h) floatHearts(c, t, ...h);
    if (id === 's9') for (let i = 0; i < 16; i++) { const q = ((t * .13 + rnd(i)) % 1); c.save(); c.translate(rnd(i + 40) * 760 - 20 + Math.sin(t + i) * 24, q * 1380 - 50); c.rotate(t * .8 + i); c.fillStyle = ['#f6b5c0', '#fff', '#ef8b9c'][i % 3]; c.beginPath(); c.ellipse(0, 0, 11, 6, 0, 0, 7); c.fill(); c.restore(); }
    else for (let i = 0; i < 7; i++) spark(c, rnd(i + 3) * 720, 120 + rnd(i + 9) * 900 - t * 5, .5 + rnd(i) * .5, Math.max(0, Math.sin(t * 1.5 + i * 2.1)) * .55);
  };
  const flat = {}, blur = {}; for (const id of ['s2', 's3', 's4', 's6', 's7', 's9']) { const a = mk(720, 1280); const q = a.getContext('2d'); scene(q, id, 99, 100, true); flat[id] = a; const b = mk(27, 48); const w = b.getContext('2d'); w.imageSmoothingQuality = 'high'; const m = mk(108, 192); m.getContext('2d').drawImage(a, 0, 0, 108, 192); w.drawImage(m, 0, 0, 27, 48); const B = mk(270, 480), bq = B.getContext('2d'); bq.filter = 'blur(14px)'; bq.drawImage(b, -20, -36, 310, 552); blur[id] = B; }
  const card = (c, id, x, y, w, h, rot, live, t) => { c.save(); c.translate(x, y); c.rotate(rot); c.shadowColor = '#3a242088'; c.shadowBlur = 40; c.shadowOffsetY = 18; c.fillStyle = '#fff9ee'; c.beginPath(); c.roundRect(-w / 2 - 18, -h / 2 - 18, w + 36, h + 36, 22); c.fill(); c.shadowColor = 'transparent'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 10); c.clip(); const s = w / 720; c.scale(s, s); c.translate(-360, -640 - (live ? 40 : 0)); live ? scene(c, id, t, 14) : c.drawImage(flat[id], 0, 0); c.restore(); };
  const REC = ['s2', 's4', 's6', 's7'];
  const draw = (c, s, t) => {
    if (s.id === 'recap') { const k = Math.min(3, Math.floor(t / 1.4)); c.drawImage(blur[REC[k]], 0, 0, 720, 1280); if (k && t - k * 1.4 < .4) { c.globalAlpha = 1 - (t - k * 1.4) / .4; c.drawImage(blur[REC[k - 1]], 0, 0, 720, 1280); c.globalAlpha = 1; }
      for (let j = 0; j <= k; j++) { const q = t - j * 1.4, a = 1 - Math.pow(1 - cl(q / .6), 3); if (k - j > 2) continue; card(c, REC[j], 360 + (1 - a) * 620 * (j % 2 ? -1 : 1), 640 + (j - 1.5) * 10, 520, 830, [-.05, .045, -.03, .02][j] + (1 - a) * .2, 0); } floatHearts(c, t, 360, 300, 4, .3); return; }
    if (s.id === 'end') { c.drawImage(blur.s9, 0, 0, 720, 1280); c.fillStyle = '#fff3e2b8'; c.fillRect(0, 0, 720, 1280); const a = back(t / .7), w = 540 * (.8 + .2 * a) * (1 + t * .003); card(c, 's9', 360, 520, w, w * 1.42, -.012 + Math.sin(t) * .004, 1, t + 1);
      const T = (txt, y, f, col, at) => { const q = io((t - at) / .7); c.save(); c.globalAlpha = q; c.font = f; c.textAlign = 'center'; c.fillStyle = col; c.shadowColor = '#fff'; c.shadowBlur = 14; c.fillText(txt, 360, y + (1 - q) * 20); c.fillText(txt, 360, y + (1 - q) * 20); c.restore(); };
      T('Faizal & Ila', 1050, '88px GV', '#7a3140', .9); T('Kebarangkalian Paling Indah', 1115, '600 33px FR', '#1f5c4a', 2.6); for (const [x, y, p] of [[110, 1020, 0], [610, 1000, 1], [80, 1120, 2], [640, 1130, 3]]) spark(c, x, y, 1.1, Math.max(0, Math.sin(t * 2 + p * 1.6))); return; }
    scene(c, s.id, t, s.d + .5);
  };
  window.frame = T => {
    const i = Math.max(0, TL.scenes.findLastIndex(s => s.t <= T + 1e-6)), s = TL.scenes[i], t = T - s.t; X.setTransform(1.5, 0, 0, 1.5, 0, 0); X.globalAlpha = 1;
    if (i && t < .5) { const q = io(t / .5), P = TL.scenes[i - 1]; draw(X, P, P.d + t); // helaian baru masuk dari kanan
      X.save(); X.translate((1 - q) * 780, 0); X.shadowColor = '#3a2420aa'; X.shadowBlur = 60; X.fillStyle = '#fff6e6'; X.fillRect(-10, -10, 740, 1300); X.shadowColor = 'transparent'; X.beginPath(); X.rect(0, 0, 720, 1280); X.clip(); draw(X, s, t); X.restore(); }
    else draw(X, s, t);
    X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = .16; X.globalCompositeOperation = 'overlay'; X.fillStyle = gpat; X.fillRect(0, 0, 1080, 1920); X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1;
    const F = Math.max(1 - T / .4, 1 - (TL.dur - T) / .6); if (F > 0) { X.globalAlpha = cl(F); X.fillStyle = '#fff6e6'; X.fillRect(0, 0, 1080, 1920); X.globalAlpha = 1; }
    return cv.toDataURL('image/jpeg', .93).slice(23);
  };
}, { TL, layers, gv: b64('great-vibes-latin-400-normal.woff2'), fr: b64('fredoka-latin-600-normal.woff2') });
if (out.startsWith('still:')) { for (const t of out.slice(6).split(',')) fs.writeFileSync(`${S}/st_${t}.jpg`, Buffer.from(await pg.evaluate(t => frame(t), +t), 'base64')); }
else {
  const N = Math.round(TL.dur * FPS), a = Math.floor(N * part / n), b = Math.floor(N * (+part + 1) / n);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-g', '60', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = a; i < b; i++) { const o = Buffer.from(await pg.evaluate(t => frame(t), i / FPS), 'base64'); if (!ff.stdin.write(o)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await br.close();
