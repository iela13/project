// Seni "paper cut" chibi dalam SVG. Setiap babak = senarai lapisan (belakang -> depan).
const INK = '#4a3230', CREAM = '#fff6e6', SKIN = '#fbd3b0', SKIN2 = '#f2b98f';
const st = (w = 3) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const p = (d, fill, w = 3, x = '') => `<path d="${d}" fill="${fill}" ${w ? st(w) : ''} ${x}/>`;
const r = (x, y, w, h, fill, rx = 8, s = 0, x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${s ? st(s) : ''} ${x2}/>`;
const c = (x, y, R, fill, s = 0, x2 = '') => `<circle cx="${x}" cy="${y}" r="${R}" fill="${fill}" ${s ? st(s) : ''} ${x2}/>`;
const e = (x, y, a, b, fill, s = 0, x2 = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" ${s ? st(s) : ''} ${x2}/>`;
const t = (x, y, txt, size, fill = INK, o = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-family="Fredoka" ${o}>${txt}</text>`;
const g = (x, y, inner, s = 1, rot = 0, extra = '') => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" ${extra}>${inner}</g>`;
const cut = inner => `<g filter="url(#cut)">${inner}</g>`;       // tepi krim + bayang, macam sticker kertas
const sh = inner => `<g filter="url(#sh)">${inner}</g>`;         // bayang antara lapisan
const flip = inner => `<g transform="scale(-1 1)">${inner}</g>`;
const limb = (d, col, w = 40) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const hand = (x, y, R = 19) => c(x, y, R, SKIN, 3);
const heart = (x, y, s, col = '#ef6f86') => g(x, y, `<path d="M0 14C-26 -4 -17 -24 -5 -20C-1 -19 0 -14 0 -12C0 -14 1 -19 5 -20C17 -24 26 -4 0 14Z" fill="${col}"/>`, s);
const flower = (x, y, s, col, mid = '#ffd56b') => g(x, y, [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-9" rx="7" ry="9" fill="${col}" transform="rotate(${a})"/>`).join('') + c(0, 0, 5, mid), s);

export const defs = `<defs>
<filter id="cut" x="-15%" y="-15%" width="130%" height="130%"><feMorphology in="SourceAlpha" operator="dilate" radius="6" result="d"/><feGaussianBlur in="d" stdDeviation="1.2" result="d1"/><feComponentTransfer in="d1" result="d2"><feFuncA type="linear" slope="6" intercept="-2"/></feComponentTransfer><feFlood flood-color="${CREAM}"/><feComposite in2="d2" operator="in" result="o"/><feMerge result="m"><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge><feDropShadow in="m" dx="5" dy="9" stdDeviation="7" flood-color="#3a2420" flood-opacity=".42"/></filter>
<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="5" stdDeviation="4" flood-color="#3a2420" flood-opacity=".32"/></filter>
<pattern id="flo" width="46" height="46" patternUnits="userSpaceOnUse"><rect width="46" height="46" fill="#fdeee0"/>${flower(12, 13, .55, '#e59ab0')}${flower(35, 35, .5, '#b79ad8')}${c(34, 11, 2.5, '#9cbf8d')}${c(11, 36, 2.5, '#9cbf8d')}</pattern>
<pattern id="gold" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#1f6b57"/><path d="M20 6L27 20L20 34L13 20Z" fill="#e3b653"/><circle cx="0" cy="0" r="4" fill="#e3b653"/><circle cx="40" cy="0" r="4" fill="#e3b653"/><circle cx="0" cy="40" r="4" fill="#e3b653"/><circle cx="40" cy="40" r="4" fill="#e3b653"/></pattern>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dbbe6"/><stop offset="1" stop-color="#d6eef6"/></linearGradient>
<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc98f"/><stop offset="1" stop-color="#ffe9c9"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
<radialGradient id="blush"><stop offset="0" stop-color="#f47c7c" stop-opacity=".75"/><stop offset="1" stop-color="#f47c7c" stop-opacity="0"/></radialGradient></defs>`;

// ---------- muka ----------
function face({ eyes = 'open', look = 0, lookY = 0, mouth = 'smile', girl = false }) {
  let o = '';
  for (const s of [-1, 1]) {
    const x = s * 34 + look;
    if (eyes === 'open') {
      o += e(x, 6 + lookY, 11.5, 15.5, '#2b1b1b') + c(x + 4, 0 + lookY, 4.6, '#fff') + c(x - 4, 12 + lookY, 2.3, '#fff');
      if (girl) o += `<path d="M${x + s * 8} ${-5 + lookY}l${s * 9} -6M${x + s * 11} ${1 + lookY}l${s * 9} -2" ${st(3)} fill="none"/>`;
    } else o += `<path d="M${x - 13} 9Q${x} ${-11} ${x + 13} 9" fill="none" ${st(4.5)}/>` + (girl ? `<path d="M${x + s * 12} 5l${s * 8} -4" ${st(3)}/>` : '');
    o += `<path d="M${x - 12} ${-24 + lookY / 2}Q${x} ${-32 + lookY / 2} ${x + 12} ${-24 + lookY / 2}" fill="none" ${st(girl ? 2.6 : 4.6)}/>`;
    o += `<circle cx="${s * 55 + look * .7}" cy="28" r="19" fill="url(#blush)"/>`;
  }
  const m = look;
  if (mouth === 'smile') o += `<path d="M${m - 11} 32Q${m} 43 ${m + 11} 32" fill="none" ${st(3.6)}/>`;
  if (mouth === 'open') o += p(`M${m - 15} 29Q${m} 34 ${m + 15} 29Q${m + 12} 53 ${m} 53Q${m - 12} 53 ${m - 15} 29Z`, '#a8383f') + e(m, 47, 8, 4.5, '#f58a8a');
  if (mouth === 'shy') o += `<path d="M${m - 9} 35q4.500 -6 9 0t9 0" fill="none" ${st(3.4)}/>`;
  if (mouth === 'chew') o += e(m, 34, 6, 4.500, '#a8383f', 2.500);
  return o + `<path d="M${m * 1.1 - 3} 20q3 3 6 0" fill="none" stroke="${SKIN2}" stroke-width="3" stroke-linecap="round"/>`;
}
// ---------- kepala ----------
export function ilaHead(o = {}) {
  const h = o.hijab || '#c9a3d6', d = o.hijab2 || '#ac82bd';
  return p('M0 -112C-78 -112 -112 -58 -108 6C-106 52 -92 84 -58 104L58 104C92 84 106 52 108 6C112 -58 78 -112 0 -112Z', h) +
    `<path d="M-84 -48C-66 -88 -34 -100 4 -100" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M0 -76C-54 -76 -82 -44 -80 4C-78 48 -44 74 0 74C44 74 78 48 80 4C82 -44 54 -76 0 -76Z" fill="${d}"/>` +
    p('M0 -68C-48 -68 -74 -38 -73 4C-71 44 -40 67 0 67C40 67 71 44 73 4C74 -38 48 -68 0 -68Z', SKIN) +
    face({ ...o, girl: true });
}
// tudung yang jatuh di bahu/dada
export function ilaDrape(o = {}) {
  const h = o.hijab || '#c9a3d6', d = o.hijab2 || '#ac82bd';
  return sh(p('M-84 58C-112 96 -112 150 -84 176C-40 206 44 204 86 172C112 148 110 94 84 58C46 92 -46 92 -84 58Z', h)) +
    `<path d="M-72 86C-34 122 34 126 78 88M-86 120C-40 158 40 160 60 146M-40 178C10 184 50 170 82 128" fill="none" stroke="${d}" stroke-width="6" stroke-linecap="round"/>`;
}
export function faizalHead(o = {}) {
  let s = c(-88, 12, 17, SKIN, 3) + c(88, 12, 17, SKIN, 3) +
    p('M-88 -8C-90 48 -52 78 0 78C52 78 90 48 88 -8C88 -62 50 -86 0 -86C-50 -86 -88 -62 -88 -8Z', SKIN) + face(o);
  const hair = '#33272b';
  if (o.songkok) s += p('M-90 4C-94 -30 -88 -52 -78 -60L78 -60C88 -52 94 -30 90 4C84 -14 78 -26 72 -32L-72 -32C-78 -26 -84 -14 -90 4Z', hair) +
    p('M-82 -46C-84 -84 -76 -118 -66 -130C-24 -142 24 -142 66 -130C76 -118 84 -84 82 -46C30 -58 -30 -58 -82 -46Z', '#26222b') + `<path d="M-60 -118C-20 -128 20 -128 60 -118" fill="none" stroke="#5a5364" stroke-width="5" stroke-linecap="round"/>`;
  else s += p('M-92 12C-106 -40 -94 -84 -54 -104C-46 -116 -20 -122 0 -114C36 -126 82 -106 94 -66C104 -40 100 -8 92 12C88 -10 84 -24 74 -36C46 -34 12 -40 -14 -58C-26 -42 -52 -30 -72 -28C-82 -18 -88 -4 -92 12Z', hair) +
    `<path d="M-14 -58C-8 -76 6 -90 22 -96M-62 -84C-46 -98 -28 -102 -12 -100M40 -92C60 -86 74 -72 80 -56" fill="none" stroke="#6b5559" stroke-width="5" stroke-linecap="round"/>`;
  return s;
}
const lanyard = `<path d="M-30 74L0 150L30 74" fill="none" stroke="#2f62a8" stroke-width="8"/>` + r(-19, 146, 38, 48, '#fff', 5, 2.5) + r(-19, 146, 38, 13, '#2f62a8', 4) + c(0, 170, 7, SKIN2) + r(-11, 181, 22, 5, '#b9c4d6', 2);

// ---------- badan penuh; asal koordinat = tengah kepala ----------
export function ila(o = {}) {
  const kain = o.kain || 'url(#flo)', arms = o.arms || '';
  const legs = o.legs === false ? '' : e(-26, 470, 24, 13, '#7a4c3e', 3) + e(28, 470, 24, 13, '#7a4c3e', 3);
  return cut(legs + p('M-60 270L-76 462Q0 482 76 462L60 270Z', o.skirt || '#d9b3c9') + `<path d="M-20 340L-26 462M22 340L30 464" stroke="${INK}" stroke-opacity=".25" stroke-width="4"/>` +
    p('M-50 100C-76 180 -88 280 -92 348Q0 372 92 348C88 280 76 180 50 100Z', kain) + (o.vest ? p('M-56 110C-74 170 -80 230 -82 278L82 278C80 230 74 170 56 110Z', '#2f8f9b') + r(-80, 236, 160, 12, '#ffe07a', 0) + `<path d="M0 120V278" ${st(3)}/>` : '') +
    (o.back || '') + (o.lany === false ? '' : `<g transform="translate(0 52)">${lanyard}</g>`) + ilaDrape(o) + arms + g(0, 0, ilaHead(o), 1, o.tilt || 0));
}
export function faizal(o = {}) {
  const shirt = o.shirt || '#8ccbc4', pants = o.pants || '#3f4a6b';
  const legs = o.walk
    ? limb('M-14 290L-58 440', pants, 46) + limb('M16 290L56 436', pants, 46) + e(-72, 466, 32, 15, '#5a3b2e', 3) + e(76, 462, 32, 15, '#5a3b2e', 3)
    : p('M-58 262L-54 456L-6 456L0 320L6 456L54 456L58 262Z', pants) + e(-34, 466, 30, 14, '#3b2a26', 3) + e(34, 466, 30, 14, '#3b2a26', 3);
  return cut(legs + (o.back || '') + r(-20, 66, 40, 34, SKIN2, 8, 3) +
    p('M-34 84C-66 92 -74 118 -74 150L-68 286Q0 300 68 286L74 150C74 118 66 92 34 84Q0 104 -34 84Z', shirt) +
    (o.vest ? p('M-36 86C-64 94 -72 118 -72 150L-68 280L68 280L72 150C72 118 64 94 36 86L0 150Z', '#2f8f9b') + r(-69, 236, 138, 12, '#ffe07a', 0) + `<path d="M0 150V280" ${st(3)}/>` : '') +
    (o.samping ? r(-78, 210, 156, 130, 'url(#gold)', 12, 3) + r(-76, 208, 152, 16, '#e3b653', 6, 2) : '') +
    (o.collar === false ? `<path d="M-22 88Q0 108 22 88M0 104V170" fill="none" ${st(3)}/>` + [116, 134, 152].map(y => c(0, y, 4, '#e3b653')).join('') : p('M-32 84L0 104L-22 126Z', '#b4e0da') + p('M32 84L0 104L22 126Z', '#b4e0da') + `<path d="M0 104V288" fill="none" ${st(2.5)}/>`) +
    (o.lany === false ? '' : lanyard) + (o.arms || '') + g(0, 0, faizalHead(o), 1, o.tilt || 0));
}
// ---------- alam & prop ----------
const cloud = (x, y, s) => g(x, y, cut(`<path d="M-70 26C-104 26 -104 -16 -68 -16C-62 -52 -8 -58 8 -28C40 -46 76 -24 66 2C94 4 92 26 70 26Z" fill="#fff"/>`), s);
const sun = (x, y) => `<circle cx="${x}" cy="${y}" r="150" fill="url(#glow)"/>` + g(x, y, cut([...Array(12)].map((_, i) => `<path d="M-9 -64L0 -92L9 -64Z" fill="#ffb347" transform="rotate(${i * 30})"/>`).join('') + c(0, 0, 54, '#ffc857')));
const bush = (x, y, s, col = '#7fae5c') => g(x, y, cut(`<path d="M-130 60C-170 10 -120 -40 -78 -24C-66 -78 10 -84 26 -38C64 -72 130 -40 116 2C160 12 156 60 130 60Z" fill="${col}"/><path d="M-80 20q14 -22 30 0M10 0q14 -22 30 0M70 30q14 -22 30 0" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>`), s);
const leafSprig = (x, y, s, rot, col = '#6f9f52') => g(x, y, cut([-60, -30, 0, 30, 60].map(a => `<path d="M0 0C-26 -50 -18 -100 0 -130C18 -100 26 -50 0 0Z" fill="${col}" transform="rotate(${a})"/><path d="M0 -10V-104" stroke="#fff" stroke-opacity=".35" stroke-width="4" transform="rotate(${a})"/>`).join('')), s, rot);
const tree = (x, y, s, col = '#6fa556') => g(x, y, cut(p('M-14 0L-8 -130L8 -130L14 0Z', '#9a6b48', 0) + `<path d="M0 -110C-90 -100 -100 -190 -50 -200C-40 -260 50 -260 56 -204C106 -190 90 -100 0 -110Z" fill="${col}"/><path d="M-40 -160q16 -24 34 0M14 -190q16 -24 34 0" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"/>`), s);
const hills = (y, col) => cut(`<path d="M-100 ${y + 260}V${y + 40}C-40 ${y - 60} 30 ${y - 70} 80 ${y + 30}C120 ${y - 130} 230 ${y - 150} 280 ${y + 10}C320 ${y - 60} 400 ${y - 50} 430 ${y + 40}C480 ${y - 160} 610 ${y - 140} 650 ${y + 20}C700 ${y - 40} 780 ${y - 20} 840 ${y + 40}V${y + 260}Z" fill="${col}"/><path d="M190 ${y - 70}l-14 60M560 ${y - 80}l18 70M240 ${y - 50}l10 44M520 ${y - 50}l-10 40" stroke="#fff" stroke-opacity=".45" stroke-width="10" stroke-linecap="round"/>`);
const cornerFlowers = (x, y, m = 1) => g(x, y, (m < 0 ? flip : a => a)(leafSprig(0, 0, 1.25, 25, '#7fae5c') + leafSprig(70, 40, 1, 40, '#5f9150') + cut(flower(50, -20, 3, '#f0889c') + flower(120, 30, 2.4, '#f6b5c0') + flower(-5, 10, 2.2, '#ffd08a', '#e98b5a'))));
const barIcon = (x, y, s) => g(x, y, r(-26, 0, 14, 22, '#ffd56b', 3) + r(-7, -16, 14, 38, '#f58a8a', 3) + r(12, -32, 14, 54, '#8fd0c8', 3), s);
const plant = (x, y, s) => g(x, y, leafSprig(0, 0, .75, 0) + cut(p('M-38 -4H38L28 58H-28Z', '#e59a6f')), s);
const monitor = (x, y, s, back) => g(x, y, cut(p('M-16 90L-30 124H30L16 90Z', '#8790a0') + r(-105, -60, 210, 152, '#39415a', 12, 3) + (back ? c(0, 14, 13, '#5d6785') : r(-93, -48, 186, 118, '#eaf4fb', 5) + r(-74, 26, 24, 32, '#f58a8a', 3) + r(-40, 4, 24, 54, '#ffc857', 3) + r(-6, -14, 24, 72, '#8fd0c8', 3) + r(28, -32, 24, 90, '#9f8ad8', 3))), s);
const mug = (x, y, s, col) => g(x, y, cut(`<path d="M26 -16C56 -18 56 24 24 22" fill="none" stroke="${col}" stroke-width="10"/>` + p('M-30 -32H30L25 36H-25Z', col) + heart(0, 0, .8, '#fff')), s);
const sun3 = (x, y, s, rot) => g(x, y, cut([-28, 0, 28].map(a => `<rect x="-6" y="-60" width="12" height="34" rx="6" fill="#ffc857" transform="rotate(${a})"/>`).join('')), s, rot);
const say = (x, y, inner, w = 130, h = 84, tail = 1) => g(x, y, cut(`<path d="M${-w / 2 + 22} ${-h / 2}H${w / 2 - 22}Q${w / 2} ${-h / 2} ${w / 2} 0Q${w / 2} ${h / 2} ${w / 2 - 22} ${h / 2}H${tail * 24 + 10}L${tail * 30} ${h / 2 + 26}L${tail * 6 - 10} ${h / 2}H${-w / 2 + 22}Q${-w / 2} ${h / 2} ${-w / 2} 0Q${-w / 2} ${-h / 2} ${-w / 2 + 22} ${-h / 2}Z" fill="#fff"/>`) + inner);
const dots = [-28, 0, 28].map(x => c(x, 0, 9, '#8d7f86')).join('');
const avatarF = (x, y, s) => g(x, y, c(0, 0, 60, '#fff') + `<clipPath id="ca"><circle r="54"/></clipPath><g clip-path="url(#ca)">${c(0, 0, 54, '#bfe3df')}${g(0, 14, faizalHead({ mouth: 'smile' }), .5)}</g>`, s);
const avatarI = (x, y, s) => g(x, y, c(0, 0, 60, '#fff') + `<clipPath id="cb"><circle r="54"/></clipPath><g clip-path="url(#cb)">${c(0, 0, 54, '#fbe3c8')}${g(0, 12, ilaHead({ mouth: 'smile' }), .46)}</g>`, s);
const msg = (x, y, w, txt, time, mine) => g(x, y, sh(r(0, 0, w, 78, mine ? '#def3c4' : '#fff', 22)) + t(22, 38, txt, 27) + t(w - 20, 65, time, 17, '#8d8f92', 'text-anchor="end"'));
const wrap = (x, y, w, h, fill) => r(x, y, w, h, fill, 0);
const floorY = 960;

// lapisan: {svg, z:kedalaman, sway, px,py:paksi, pop:saat muncul, blink:svg mata tutup}
const both = f => ({ svg: f('open'), blink: f('happy') });

export const scenes = {
  // 1. Pejabat
  s1: () => [
    { z: 0, svg: wrap(-100, -120, 920, 1520, 'url(#sky)') + sun(590, 190) },
    { z: .15, drift: 14, svg: cloud(160, 330, .95) + cloud(500, 400, .7) },
    { z: .25, svg: hills(640, '#8fb7a6') + hills(720, '#a9c98a') },
    { z: .5, svg: cut(r(20, 520, 300, 420, '#f3dfc0', 10, 3) + r(400, 520, 300, 420, '#f3dfc0', 10, 3) + p('M0 520L30 470H300V520Z', '#c56b52') + p('M720 520L690 470H420V520Z', '#c56b52') +
        [0, 1, 2].map(i => [0, 1].map(j => r(46 + j * 112, 560 + i * 122, 88, 84, '#79b2c4', 8, 3) + r(52 + j * 112, 566 + i * 122, 34, 72, '#a9d5e0', 5) + r(476 + j * 112, 560 + i * 122, 88, 84, '#79b2c4', 8, 3) + r(482 + j * 112, 566 + i * 122, 34, 72, '#a9d5e0', 5)).join('')).join('')) +
      cut(r(256, 420, 208, 520, '#fbeed8', 10, 3) + p('M236 424L360 330L484 424Z', '#d9785c') + barIcon(360, 488, 1.500) + r(282, 560, 156, 90, '#79b2c4', 8, 3) + `<path d="M334 560V650M386 560V650" ${st(3)}/>`) +
      cut(r(90, 680, 540, 118, '#2f4a7d', 14, 3) + t(360, 730, 'JABATAN PERANGKAAN', 41, '#fff', 'text-anchor="middle" font-weight="600"') + t(360, 777, 'NEGERI PERLIS', 34, '#ffd56b', 'text-anchor="middle" font-weight="600" letter-spacing="4"')) +
      cut(r(280, 822, 160, 122, '#4c6f86', 6, 3) + `<path d="M360 822V944" ${st(4)}/>` + r(288, 830, 64, 108, '#93c6d6', 4) + r(368, 830, 64, 108, '#93c6d6', 4)) },
    { z: .7, svg: cut(`<path d="M-100 930H820V1420H-100Z" fill="#8dbb62"/>`) + cut(`<path d="M250 934H470L690 1420H20Z" fill="#b9aeb6"/>`) + `<path d="M360 960V1010M360 1050V1120M360 1160V1260" stroke="#fff" stroke-width="12" stroke-linecap="round"/>` + tree(70, 1010, 1.15) + tree(650, 1010, 1.15, '#7fb35f') + bush(90, 1050, .6) + bush(640, 1050, .6) },
    { z: 1.3, sway: .7, px: 360, py: 1400, svg: cornerFlowers(40, 1270) + cornerFlowers(690, 1270, -1) },
    { z: 1.3, sway: .8, px: 0, py: 0, svg: leafSprig(-30, -30, 2, 130, '#6f9f52') + leafSprig(90, -60, 1.6, 165, '#7fae5c') },
    { z: .9, pop: .5, out: 5.2, px: 360, py: 200, svg: cut(r(90, 110, 540, 220, '#fff9ee', 28)) + r(104, 124, 512, 192, 'none', 20, 0, 'stroke="#e3b7a4" stroke-width="3" stroke-dasharray="9 8"') + `<text x="360" y="212" font-family="Great Vibes" font-size="58" fill="#7a4238" text-anchor="middle">Kisah di Sebalik Data</text>` + heart(228, 278, .8) + heart(492, 278, .8) + t(360, 288, 'Faizal &amp; Ila', 34, '#b5566a', 'text-anchor="middle"') },
  ],
  // 2. Curi pandang
  s2: () => {
    const f = ey => g(470, 480, faizal({ eyes: ey, look: -13, lookY: 7, mouth: 'smile', tilt: -7, legs: 0, arms: limb('M66 130Q100 220 40 246', '#8ccbc4', 38) + limb('M-62 140Q-96 200 -74 180L-66 112', '#8ccbc4', 36) + hand(-62, 82) }), 1.05);
    const i = ey => g(225, 780, ila({ eyes: ey, look: 9, lookY: 6, mouth: 'smile', arms: limb('M-64 170Q-104 250 10 280', 'url(#flo)', 42) + limb('M66 170Q110 250 60 286', 'url(#flo)', 42) + hand(26, 284) + hand(48, 290) }), 1.28);
    return [
      { z: 0, svg: wrap(-100, -120, 920, 1520, '#f0d9b8') + [0, 1, 2, 3, 4, 5, 6].map(k => r(-90 + k * 140, -120, 66, 1100, '#f6e4c8', 0)).join('') +
          cut(r(430, 90, 330, 420, '#b07a55', 10, 3) + r(448, 108, 300, 384, 'url(#sky)', 4)) + `<clipPath id="w2"><rect x="448" y="108" width="300" height="384"/></clipPath><g clip-path="url(#w2)">${g(330, 260, hills(80, '#8fb7a6'), .6)}<rect x="430" y="400" width="340" height="110" fill="#a4cc6d"/><path d="M430 430H770M430 462H770" stroke="#7fb04f" stroke-width="7"/>${cloud(560, 180, .6)}</g>` + `<path d="M598 108V492M448 300H748" stroke="#b07a55" stroke-width="12"/>` +
          cut(r(50, 110, 320, 150, '#2f4a7d', 12, 3) + barIcon(110, 190, 1.2) + t(160, 178, 'Jabatan', 34, '#fff') + t(160, 218, 'Perangkaan', 34, '#fff') + t(160, 246, 'PERLIS', 22, '#ffd56b', 'letter-spacing="4"')) +
          g(0, 90, cut(r(50, 320, 200, 14, '#b07a55', 4)) + cut([['#f58a8a', 0], ['#8fd0c8', 34], ['#ffc857', 68], ['#9f8ad8', 102]].map(([k, d]) => r(64 + d, 250 + 0, 28, 70, k, 4, 2.500)).join(''))) },
      { z: .35, sway: .8, px: 470, py: 760, ...both(f) },
      { z: .4, svg: cut(r(260, 720, 560, 300, '#c98d5e', 8, 3) + r(240, 700, 600, 36, '#e0a875', 8, 3)) + monitor(655, 610, .8, true) + mug(312, 672, .75, '#8ccbc4') },
      { z: .8, sway: .7, px: 225, py: 1250, ...both(i) },
      { z: .95, svg: cut(r(-120, 1130, 980, 320, '#c98d5e', 8, 3) + r(-120, 1100, 980, 44, '#e8b583', 8, 3)) + monitor(570, 1000, 1.18) + cut(r(170, 1082, 250, 34, '#e9edf3', 8, 3) + [0, 1, 2, 3, 4, 5, 6].map(k => r(184 + k * 32, 1090, 24, 10, '#b4bfcc', 3)).join('')) + plant(60, 1050, 1) },
      { z: 1.4, sway: .6, px: 700, py: 1400, svg: cornerFlowers(700, 1330, -1) },
      { z: .5, pop: 5.700, px: 320, py: 330, svg: say(318, 335, heart(0, 6, 1.700), 120, 88, 1) },
    ];
  },
  // 3. Mesej pertama
  s3: () => {
    const m = g(0, 0, sh(r(150, 500, 440, 250, '#fff', 30)) + t(180, 556, 'Salam, Ila..', 38, INK, 'font-weight="600"') + t(180, 612, 'saya nak tanya pasal', 36) + t(180, 660, 'data banci, boleh?', 36) + t(566, 724, '10:24 AM', 23, '#8d8f92', 'text-anchor="end"'));
    return [
      { z: 0, svg: wrap(-100, -120, 920, 1520, '#d9a878') + [0, 1, 2, 3, 4, 5].map(k => `<path d="M-100 ${40 + k * 250}H820" stroke="#c18f5e" stroke-width="6"/>`).join('') + g(610, 130, cut(r(-120, -90, 300, 210, '#fff', 10, 3) + [0, 1, 2, 3].map(k => r(-90 + k * 56, 80 - 36 * (k + 1), 38, 36 * (k + 1), ['#f58a8a', '#ffc857', '#8fd0c8', '#9f8ad8'][k], 4)).join('')), 1, 12) + g(60, 170, cut(r(-100, -120, 230, 270, '#2f4a7d', 12, 3) + barIcon(30, 20, 2)), 1, -10) + g(90, 1190, cut(r(-150, -50, 260, 70, '#9f8ad8', 8, 3) + r(-140, -110, 250, 62, '#f58a8a', 8, 3)), 1, 6) },
      { z: .6, sway: .9, px: 360, py: 1300, svg: g(360, 660, cut(r(-275, -520, 550, 1080, '#2c2f42', 70)) + r(-250, -495, 500, 1030, '#a9c9ec', 50) + `<path d="M-250 -445Q-250 -495 -200 -495H200Q250 -495 250 -445V-290H-250Z" fill="#3a69ad"/>` + r(-80, -495, 160, 30, '#2c2f42', 15) + t(-215, -440, '10:24', 27, '#fff') + r(180, -460, 40, 20, '#fff', 5) + avatarF(-170, -355, .85) + t(-100, -362, 'Faizal', 40, '#fff', 'font-weight="600"') + t(-100, -324, 'dalam talian', 25, '#cfe1f7') + sh(r(-65, -262, 130, 46, '#7f9fc9', 23)) + t(0, -230, 'Hari ini', 25, '#fff', 'text-anchor="middle"') + cloud(-130, 280, .5).replace('#fff"/>', '#bdd6f1"/>') + cloud(110, 200, .6).replace('#fff"/>', '#bdd6f1"/>') + r(-225, 440, 380, 66, '#fff', 33) + t(-195, 483, 'Tulis mesej...', 27, '#9aa3ae') + c(200, 473, 33, '#3a69ad') + `<path d="M188 460L214 473L188 486L193 473Z" fill="#fff"/>`, 1, -4) },
      { z: .62, sway: .9, px: 360, py: 1300, pop: 2.900, svg: g(0, 0, m, 1, 0, 'transform-origin="360 660"') + sun3(610, 480, .9, 40) },
      { z: .7, sway: .9, px: 360, py: 1300, svg: cut(limb('M-60 1330Q-10 1120 70 960', SKIN, 100) + limb('M780 1330Q730 1120 650 960', SKIN, 100)) + cut(p('M-140 1240L70 1190L110 1420H-140Z', 'url(#flo)')) + cut(p('M860 1240L650 1190L610 1420H860Z', 'url(#flo)')) },
    ];
  },
  // 4. Chat malam
  s4: () => {
    const phone = (x, y, col) => g(x, y, r(-34, -56, 68, 112, col, 12, 3) + c(-14, -36, 8, '#00000055'), 1, 0);
    const f = ey => g(170, 370, faizal({ eyes: ey, look: 10, lookY: 8, mouth: 'smile', tilt: 5, lany: false, arms: limb('M-62 140Q-90 240 -20 236', '#8ccbc4', 38) + limb('M64 140Q110 220 70 214', '#8ccbc4', 38) + phone(48, 190, '#39415a') + hand(20, 214) + hand(66, 220) }), 1.1);
    const i = () => g(180, 940, ila({ eyes: 'happy', mouth: 'open', tilt: -5, lany: false, arms: limb('M-60 170Q-96 260 -10 244', 'url(#flo)', 42) + limb('M62 170Q110 250 66 238', 'url(#flo)', 42) + phone(40, 208, '#e58aa0') + hand(12, 236) + hand(62, 238) }), 1.1);
    const star = [[90, 90], [200, 60], [560, 70], [650, 150], [420, 110], [310, 170]].map(([x, y]) => c(x, y, 4, '#fff3c4')).join('');
    return [
      { z: 0, svg: wrap(-100, -120, 920, 860, '#5d5480') + cut(r(330, -40, 470, 330, '#b98a68', 10, 3) + r(348, -20, 440, 292, '#2d3a68', 4)) + star + g(620, 110, cut(`<path d="M20 -44A46 46 0 1 0 44 22A36 36 0 1 1 20 -44Z" fill="#ffe9a8"/>`)) + `<path d="M566 -20V272" stroke="#b98a68" stroke-width="12"/>` + `<circle cx="60" cy="210" r="260" fill="url(#glow)" opacity=".5"/>` },
      { z: .35, sway: .8, px: 170, py: 700, ...both(f) },
      { z: .5, svg: cut(`<path d="M-120 700L840 560V1440H-120Z" fill="#c793b0"/>`) + [0, 1, 2, 3].map(k => `<path d="M${40 + k * 200} 760V1440" stroke="#bb84a3" stroke-width="30"/>`).join('') + cut(r(420, 1090, 260, 190, '#e8b0bf', 50, 3)) + heart(550, 1190, 2.600, '#fff') + plant(655, 1130, .01) },
      { z: .7, sway: .9, px: 180, py: 1300, svg: i() },
      { z: 1, svg: cut(r(-120, 1236, 980, 200, '#e0a875', 8, 3)) + mug(620, 1200, 1, '#9f8ad8') },
      { z: .8, pop: 1.300, px: 520, py: 330, svg: avatarF(345, 330, .55) + msg(385, 300, 300, 'Esok turun padang?', '9:42 PM') },
      { z: .8, pop: 4.100, px: 520, py: 420, svg: msg(385, 400, 300, 'Dah siap laporan?', '9:43 PM') },
      { z: .8, pop: 5.700, px: 520, py: 780, svg: avatarI(355, 770, .55) + msg(395, 735, 300, 'Hahaha.. belum lagi!', '9:44 PM', 1) },
      { z: .8, pop: 6.500, px: 520, py: 880, svg: msg(395, 835, 300, 'Ish, cepatnya masa..', '9:44 PM', 1) },
      { z: .8, pop: 7.200, px: 520, py: 980, svg: msg(395, 935, 300, 'Jumpa esok ya :)', '9:45 PM', 1) },
    ];
  },
  // 5. Terserempak, malu
  s5: () => {
    const f = ey => g(520, 520, faizal({ eyes: ey, look: 16, mouth: 'shy', walk: 1, tilt: 4, arms: limb('M-60 140Q-104 200 -86 262', '#8ccbc4', 38) + hand(-84, 278) + g(62, 214, r(-34, -50, 74, 100, '#f58a8a', 6, 3) + r(-22, -34, 50, 12, '#fff', 3), 1, 6) + limb('M62 140Q104 200 66 238', '#8ccbc4', 38) + hand(50, 240) }), 1.12);
    const i = ey => g(195, 590, ila({ eyes: ey, look: -14, lookY: 4, mouth: 'shy', tilt: -5, arms: g(0, 228, r(-52, -44, 104, 88, '#ffc857', 6, 3) + r(-36, -26, 72, 12, '#fff', 3)) + limb('M-64 170Q-104 240 -30 252', 'url(#flo)', 40) + limb('M64 170Q104 240 30 252', 'url(#flo)', 40) + hand(-14, 252) + hand(16, 252) }), 1.08);
    return [
      { z: 0, svg: wrap(-100, -120, 920, 1520, 'url(#sky)') + hills(560, '#8fb7a6') + cloud(540, 150, .9) + cloud(150, 230, .7) },
      { z: .25, svg: tree(60, 860, 1.500) + tree(670, 860, 1.600, '#7fb35f') + tree(370, 850, 1, '#8fbf6d') + bush(230, 850, .8) + bush(520, 850, .8, '#8fbf6d') },
      { z: .5, svg: cut(r(-120, -120, 980, 150, '#d9785c', 0, 3) + r(-120, 24, 980, 32, '#fbeed8', 0, 3)) + cut(r(-60, 40, 76, 900, '#fbeed8', 4, 3)) + cut(r(322, 40, 76, 900, '#fbeed8', 4, 3)) + cut(r(704, 40, 76, 900, '#fbeed8', 4, 3)) + cut(`<path d="M-120 900H840V1440H-120Z" fill="#e3cdb0"/>`) + [0, 1, 2, 3].map(k => `<path d="M-120 ${980 + k * 100}H840" stroke="#cfb492" stroke-width="5"/>`).join('') + [-3, -2, -1, 0, 1, 2, 3].map(k => `<path d="M${360 + k * 100} 906L${360 + k * 190} 1440" stroke="#cfb492" stroke-width="5"/>`).join('') },
      { z: .75, sway: 1.500, move: 10, px: 520, py: 1040, ...both(f) },
      { z: .9, sway: 1.500, move: -10, px: 195, py: 1100, ...both(i) },
      { z: 1.4, sway: .6, px: 0, py: 1400, svg: cornerFlowers(40, 1290) + cornerFlowers(700, 1310, -1) },
      { z: .95, pop: 2, px: 200, py: 410, svg: say(170, 400, dots) },
      { z: .95, pop: 2.700, px: 560, py: 310, svg: say(590, 312, dots, 130, 84, -1) },
    ];
  },
  // 6. Turun padang
  s6: () => {
    const f = ey => g(500, 560, faizal({ eyes: ey, look: -10, mouth: 'open', vest: 1, lany: false, arms: limb('M64 140Q112 120 118 50', '#8ccbc4', 38) + hand(118, 34) + limb('M-62 140Q-104 210 -52 240', '#8ccbc4', 38) + hand(-40, 240) }), 1.12);
    const i = () => g(220, 620, ila({ eyes: 'happy', mouth: 'open', vest: 1, lany: false, arms: g(0, 224, r(-60, -42, 120, 84, '#39415a', 10, 3) + r(-50, -33, 100, 66, '#eaf4fb', 4) + r(-34, 4, 14, 22, '#f58a8a', 2) + r(-12, -8, 14, 34, '#ffc857', 2) + r(10, -20, 14, 46, '#8fd0c8', 2)) + limb('M-64 170Q-108 240 -56 250', 'url(#flo)', 40) + limb('M64 170Q108 240 56 250', 'url(#flo)', 40) + hand(-50, 246) + hand(50, 246) }), 1.06);
    const padi = (y, col, col2) => cut(`<path d="M-120 ${y}Q360 ${y - 30} 840 ${y}V1440H-120Z" fill="${col}"/>`) + [...Array(24)].map((_, k) => `<path d="M${-90 + k * 38} ${y + 40}q-4 -26 -12 -34M${-90 + k * 38} ${y + 40}v-40M${-90 + k * 38} ${y + 40}q4 -26 12 -34" stroke="${col2}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('');
    return [
      { z: 0, svg: wrap(-100, -120, 920, 1520, 'url(#sky)') + sun(130, 170) },
      { z: .12, drift: 16, svg: cloud(420, 160, .9) + cloud(620, 270, .65) },
      { z: .22, svg: hills(470, '#93a9a8') + hills(570, '#86b08a') },
      { z: .4, svg: padi(690, '#b4d670', '#86b34a') + g(590, 610, cut([-90, -30, 40, 100].map(x => r(x - 6, 60, 14, 80, '#8a5a3c', 2)).join('') + r(-110, -40, 230, 106, '#c98d5e', 4, 3) + `<path d="M-110 -10H120M-110 24H120" stroke="#a8703f" stroke-width="4"/>` + p('M-140 -36L-80 -120H90L150 -36Z', '#a5533f') + r(-80, -18, 56, 50, '#6e4430', 3, 3) + r(26, -18, 60, 84, '#6e4430', 3, 3))) + tree(420, 720, .9) },
      { z: .6, svg: padi(800, '#9fcb5b', '#73a53d') },
      { z: .7, svg: cut(`<path d="M-120 980Q360 940 840 980V1440H-120Z" fill="#d8b283"/>`) },
      { z: .8, sway: 1, px: 500, py: 1080, ...both(f) },
      { z: .9, sway: 1, px: 220, py: 1120, svg: i() },
      { z: 1.4, sway: .8, px: 360, py: 1420, svg: [-60, 40, 640, 740].map((x, k) => leafSprig(x, 1360, 1.500, k * 6 - 10, k % 2 ? '#8fbf4c' : '#76a83f')).join('') + cut(flower(120, 1270, 2.400, '#f0889c') + flower(610, 1285, 2.200, '#ffd08a', '#e98b5a')) },
      { z: .95, pop: 2.200, px: 360, py: 400, svg: sun3(640, 420, 1, 30) + say(330, 405, heart(0, 6, 1.700), 120, 88, -1) },
    ];
  },
  // 7. Makan
  s7: () => {
    const f = () => g(520, 510, faizal({ eyes: 'happy', mouth: 'chew', lany: false, tilt: 4, arms: limb('M-64 140Q-110 210 -60 160L-38 90', '#8ccbc4', 36) + `<path d="M-34 74L-8 44" stroke="#c9ced8" stroke-width="9" stroke-linecap="round"/>` + hand(-38, 80) + limb('M64 140Q104 240 40 270', '#8ccbc4', 38) + hand(30, 270) }), 1.18);
    const i = ey => g(205, 580, ila({ eyes: ey, look: 14, mouth: 'open', lany: false, tilt: -4, arms: limb('M-64 170Q-104 260 -30 280', 'url(#flo)', 40) + limb('M64 170Q100 250 74 170L64 100', 'url(#flo)', 38) + hand(62, 92) }), 1.14);
    const bowl = (x, y, s, inner, col = '#fff') => g(x, y, cut(e(0, 0, 96, 34, col, 3) + e(0, 0, 82, 26, inner, 2) + p('M-96 4C-90 74 -50 92 0 92C50 92 90 74 96 4C60 44 -60 44 -96 4Z', col) + [-50, 0, 50].map(q => flower(q, 62 - Math.abs(q) * .2, .9, '#f0889c')).join('')), s);
    const mango = (x, y, s, rot) => g(x, y, cut(`<path d="M-50 10C-54 -40 10 -56 44 -26C70 0 40 46 -4 44C-34 44 -48 32 -50 10Z" fill="#9cc354" ${st(3)}/><path d="M-30 -8C-20 -30 6 -36 24 -26" stroke="#e8e07a" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M38 -28l10 -16" stroke="#7a5238" stroke-width="7" stroke-linecap="round"/>`), s, rot);
    return [
      { z: 0, svg: wrap(-100, -120, 920, 1520, 'url(#dusk)') + hills(460, '#c9ae93') + cut(`<path d="M-120 620H840V1000H-120Z" fill="#d7c77d"/>`) },
      { z: .3, svg: cut(r(-120, -120, 980, 160, '#b0764e', 0, 3) + [...Array(12)].map((_, k) => `<path d="M${-120 + k * 82} 36h82v40q-41 44 -82 0Z" fill="${k % 2 ? '#fff6e6' : '#ef8b7a'}" ${st(3)}/>`).join('')) + cut(r(-20, 60, 34, 900, '#a8703f', 4, 3)) + cut(r(706, 60, 34, 900, '#a8703f', 4, 3)) + `<circle cx="360" cy="200" r="200" fill="url(#glow)"/><path d="M360 60V150" ${st(5)}/>` + cut(p('M310 190Q320 144 360 144Q400 144 410 190Z', '#ffc857') + e(360, 192, 50, 9, '#fff3c4')) + g(150, 250, cut(r(-120, -56, 240, 110, '#6e4430', 12, 3) + t(0, -10, 'LAKSA', 36, '#ffd56b', 'text-anchor="middle" font-weight="600"') + t(0, 32, 'PERLIS', 32, '#fff', 'text-anchor="middle"')), 1, -3) },
      { z: .6, sway: 1.300, px: 520, py: 1050, svg: f() },
      { z: .65, sway: 1, px: 205, py: 1050, ...both(i) },
      { z: .95, svg: cut(r(-120, 900, 980, 540, '#f7efe2', 10, 3)) + [...Array(9)].map((_, k) => r(-110 + k * 110, 904, 54, 540, '#ef8b7a', 0, 0, 'opacity=".4"')).join('') + [0, 1, 2, 3, 4].map(k => r(-120, 930 + k * 110, 980, 54, '#ef8b7a', 0, 0, 'opacity=".4"')).join('') + bowl(210, 990, 1.150, '#d9784a') + `<path d="M150 984q30 -14 60 0t60 0M160 996q30 -12 56 0" stroke="#fff3dc" stroke-width="7" fill="none"/>` + bowl(520, 1000, 1.150, '#d9784a', '#bfe3df') + `<path d="M460 994q30 -14 60 0t60 0M470 1006q30 -12 56 0" stroke="#fff3dc" stroke-width="7" fill="none"/>` + g(360, 1190, cut(e(0, 20, 170, 46, '#fff', 3)) + mango(-70, -6, 1.100, -10) + mango(66, -8, 1.100, 14) + mango(0, 16, 1.100, 4)) + g(630, 1180, cut(p('M-36 -70H36L26 70H-26Z', '#f3a7b8') + r(-30, -52, 24, 24, '#fff', 5) + `<path d="M10 -70L26 -124" stroke="#ef6f86" stroke-width="9" stroke-linecap="round"/>`)) + g(90, 1190, cut(p('M-36 -70H36L26 70H-26Z', '#b9793f') + r(2, -52, 24, 24, '#fff', 5) + `<path d="M-6 -70L-22 -124" stroke="#8fd0c8" stroke-width="9" stroke-linecap="round"/>`)) },
      { z: 1, pop: 5.300, px: 360, py: 380, svg: say(362, 372, heart(0, 6, 1.700), 120, 88, 1) + sun3(660, 380, .9, 34) },
    ];
  },
  // 8. Data hati
  s8: () => {
    const f = ey => g(170, 805, faizal({ eyes: ey, look: 12, lookY: -5, mouth: 'open', tilt: 3, arms: limb('M-62 140Q-104 220 -60 270', '#8ccbc4', 38) + hand(-52, 274) + limb('M62 140Q120 130 146 60', '#8ccbc4', 38) + `<path d="M150 46L176 -4" stroke="#c98d5e" stroke-width="10" stroke-linecap="round"/>` + hand(148, 46) }), .98);
    return [
      { z: 0, svg: wrap(-100, -120, 920, 1520, '#cfe3dc') + [0, 1, 2, 3, 4, 5, 6].map(k => r(-90 + k * 140, -120, 66, 1200, '#daeae4', 0)).join('') + cut(`<path d="M-120 1080H840V1440H-120Z" fill="#c9a077"/>`) },
      { z: .3, svg: cut(r(50, 90, 640, 600, '#fff', 16) + r(50, 90, 640, 600, 'none', 16, 0, 'stroke="#b07a55" stroke-width="16"')) + t(370, 160, 'Data Hati Faizal', 44, '#2f4a7d', 'text-anchor="middle" font-weight="600"') + `<path d="M120 200V620H640" fill="none" ${st(5)}/>` + [0, 1, 2, 3].map(k => `<path d="M126 ${280 + k * 86}H636" stroke="#d8dfe8" stroke-width="3" stroke-dasharray="8 8"/>`).join('') + t(200, 655, 'Kerja', 27, INK, 'text-anchor="middle"') + t(322, 655, 'Kopi', 27, INK, 'text-anchor="middle"') + t(444, 655, 'Tidur', 27, INK, 'text-anchor="middle"') + t(566, 655, 'Ila', 34, '#d9526c', 'text-anchor="middle" font-weight="600"') },
      { z: .32, grow: .6, px: 200, py: 618, svg: r(162, 500, 76, 117, '#8fd0c8', 6, 3) },
      { z: .32, grow: 1.100, px: 322, py: 618, svg: r(284, 540, 76, 77, '#ffc857', 6, 3) },
      { z: .32, grow: 1.600, px: 444, py: 618, svg: r(406, 520, 76, 97, '#9f8ad8', 6, 3) },
      { z: .32, grow: 7.500, slow: 1, px: 566, py: 618, svg: r(528, 262, 76, 355, '#ef6f86', 6, 3) + [320, 400, 480, 560].map(y => heart(566, y, 1.100, '#ffd3da')).join('') },
      { z: .34, pop: 11, px: 566, py: 220, svg: cut(heart(566, 222, 2.800)) },
      { z: .8, sway: 1, px: 170, py: 1290, ...both(f) },
      { z: 1, svg: plant(620, 1130, 1.700) },
      { z: 1.4, sway: .6, px: 0, py: 1400, svg: cornerFlowers(20, 1330) },
    ];
  },
  // 9. Nikah
  s9: () => {
    const f = () => g(480, 560, faizal({ eyes: 'happy', mouth: 'open', songkok: 1, samping: 1, shirt: '#1f6b57', pants: '#1f6b57', collar: false, lany: false, tilt: -6, arms: limb('M-62 140Q-100 210 -70 260', '#1f6b57', 40) + hand(-68, 276) + limb('M62 140Q108 210 72 262', '#1f6b57', 40) + hand(70, 276) + flower(38, 140, 1.300, '#fff', '#e3b653') }), 1.15);
    const i = () => g(240, 600, ila({ eyes: 'happy', mouth: 'smile', hijab: '#2f8a6f', hijab2: '#1f6b57', kain: '#1f6b57', skirt: 'url(#gold)', lany: false, tilt: 6, arms: `<path d="M-90 340Q0 364 90 340" fill="none" stroke="#e3b653" stroke-width="9"/>` + leafSprig(0, 244, .9, 0) + cut(flower(-26, 190, 2.300, '#ef6f86') + flower(28, 186, 2.300, '#f7a3b0') + flower(0, 156, 2.300, '#fff') + flower(2, 214, 2, '#ef6f86')) + limb('M-64 170Q-108 240 -26 262', '#1f6b57', 40) + limb('M64 170Q108 240 26 262', '#1f6b57', 40) + hand(-12, 262) + hand(14, 264) + g(0, 0, [-60, -30, 0, 30, 60].map(a => c(Math.sin(a / 57.3) * 100, -Math.cos(a / 57.3) * 100, 6, '#e3b653')).join(''), 1, 6) }), 1.08);
    const arch = [...Array(25)].map((_, k) => { const a = Math.PI * (1 + k / 24), R = 296; const x = 360 + Math.cos(a) * R, y = 420 + Math.sin(a) * R * .95; return leafSprig(x, y, .5, k * 40) + flower(x, y, 2.300 + (k % 3) * .500, ['#f6b5c0', '#fff', '#ef8b9c', '#ffd9a0'][k % 4]); }).join('');
    return [
      { z: 0, svg: wrap(-100, -120, 920, 1520, 'url(#sky)') + cloud(150, 200, .8) + cloud(560, 120, .8) + hills(560, '#8fb7a6') + cut(`<path d="M-120 740H840V1000H-120Z" fill="#6fb3cf"/>`) + `<path d="M40 790h90M260 820h120M520 790h110M600 850h90M80 860h80" stroke="#c5e4ef" stroke-width="7" stroke-linecap="round"/>` },
      { z: .45, svg: cut(r(10, 420, 40, 560, '#fff', 6, 3) + r(670, 420, 40, 560, '#fff', 6, 3)) + cut([...Array(12)].map((_, k) => p(`M${-100 + k * 82} 990V800L${-72 + k * 82} 770L${-44 + k * 82} 800V990Z`, '#fff', 2.500)).join('') + r(-120, 850, 980, 22, '#fff', 0, 2.500)) + cut(arch) },
      { z: .6, svg: cut(`<path d="M-120 970H840V1440H-120Z" fill="#c9976b"/>`) + [0, 1, 2, 3].map(k => `<path d="M-120 ${1040 + k * 80}H840" stroke="#a97849" stroke-width="5"/>`).join('') },
      { z: .8, sway: 1, px: 480, py: 1100, svg: f() },
      { z: .85, sway: 1, px: 240, py: 1120, svg: i() },
      { z: 1.4, sway: .6, px: 0, py: 1400, svg: cornerFlowers(30, 1290) + cornerFlowers(700, 1290, -1) },
    ];
  },
};
