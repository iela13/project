// Lapisan SVG -> PNG lutsinar + layers.json.  node raster.mjs <outdir> [s1 s2 ...]
import { createRequire } from 'module'; import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
import { scenes, defs } from './art.js';
const out = process.argv[2], only = process.argv.slice(3);
fs.mkdirSync(out, { recursive: true });
const b64 = f => fs.readFileSync(new URL('./fonts/' + f, import.meta.url)).toString('base64');
const css = `@font-face{font-family:Fredoka;font-weight:400;src:url(data:font/woff2;base64,${b64('fredoka-latin-400-normal.woff2')})}@font-face{font-family:Fredoka;font-weight:600;src:url(data:font/woff2;base64,${b64('fredoka-latin-600-normal.woff2')})}@font-face{font-family:'Great Vibes';src:url(data:font/woff2;base64,${b64('great-vibes-latin-400-normal.woff2')})}body{margin:0;background:transparent}`;
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 880, height: 1480 }, deviceScaleFactor: 1.5 });
const meta = {};
await pg.setContent(`<style>${css}</style><p style="font-family:Fredoka">a<b>b</b></p><p style="font-family:'Great Vibes'">a</p>`);
await pg.evaluate(() => document.fonts.ready);
const shot = async (svg, f) => {
  await pg.evaluate(h => { document.body.innerHTML = h; }, `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="1480" viewBox="-80 -100 880 1480">${defs}${svg}</svg>`);
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: f, omitBackground: true });
};
for (const [k, fn] of Object.entries(scenes)) {
  if (only.length && !only.includes(k)) continue;
  meta[k] = [];
  for (const [i, L] of fn().entries()) {
    const { svg, blink, ...m } = L; m.src = `${k}_${i}.png`; await shot(svg, `${out}/${m.src}`);
    if (blink) { m.blink = `${k}_${i}b.png`; await shot(blink, `${out}/${m.blink}`); }
    meta[k].push(m);
  }
}
for (const k in meta) fs.writeFileSync(`${out}/${k}.json`, JSON.stringify(meta[k])); await br.close();
