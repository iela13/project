// Data permainan: kebutuhan, keahlian, karier, barang, aksi, tetangga. Harga dalam ribuan rupiah.
const LOT = { W: 18, H: 14, gate: [8, 9] };
const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const NEEDS = {
  lapar:   { l: 'Kenyang', w: 'sangat lapar',  ic: 'bowl',  d: .115 },
  tenaga:  { l: 'Tenaga', w: 'sangat lelah',   ic: 'moon',  d: .092 },
  toilet:  { l: 'Toilet', w: 'kebelet',   ic: 'drop',  d: .17 },
  bersih:  { l: 'Bersih', w: 'perlu mandi',   ic: 'soap',  d: .08 },
  hibur:   { l: 'Hiburan', w: 'mulai bosan',  ic: 'note',  d: .11 },
  sosial:  { l: 'Sosial', w: 'merasa kesepian',   ic: 'chat',  d: .075 },
};
const SKILLS = { masak: 'Memasak', logika: 'Logika', kreatif: 'Kreativitas', bugar: 'Kebugaran', karisma: 'Karisma' };

const TRAITS = {
  supel:   { l: 'Supel',        d: 'Lebih cepat akrab dengan orang' },
  rajin:   { l: 'Rajin',        d: 'Keahlian naik 30% lebih cepat' },
  seniman: { l: 'Jiwa seni',    d: 'Karya terjual lebih mahal' },
  kuat:    { l: 'Tahan banting',d: 'Tenaga berkurang lebih lambat' },
  hemat:   { l: 'Hemat',        d: 'Tagihan rumah lebih murah 30%' },
};

const JOBS = {
  kuliner: { l: 'Kuliner', skill: 'masak', from: 9, to: 15, lv: [['Tukang cuci piring', 90], ['Juru masak warung', 140], ['Koki restoran', 220], ['Kepala dapur', 330], ['Pemilik rumah makan', 500]] },
  digital: { l: 'Digital', skill: 'logika', from: 9, to: 16, lv: [['Admin toko daring', 100], ['Penguji aplikasi', 155], ['Pemrogram', 250], ['Pemimpin tim', 370], ['Pendiri perusahaan rintisan', 540]] },
  seni:    { l: 'Seni', skill: 'kreatif', from: 10, to: 15, lv: [['Pelukis mural pemula', 85], ['Ilustrator', 140], ['Perancang batik', 230], ['Seniman pameran', 345], ['Maestro', 520]] },
  olahraga:{ l: 'Olahraga', skill: 'bugar', from: 7, to: 12, lv: [['Penjaga lapangan', 85], ['Pelatih senam', 135], ['Atlet daerah', 225], ['Atlet nasional', 350], ['Pelatih tim nasional', 510]] },
  layanan: { l: 'Pelayanan warga', skill: 'karisma', from: 8, to: 14, lv: [['Staf kelurahan', 95], ['Penyuluh', 145], ['Juru bicara', 235], ['Lurah', 350], ['Camat', 500]] },
};

// n = perubahan kebutuhan per menit; until = berhenti bila kebutuhan penuh
const ACTS = {
  camilan: { l: 'Makan camilan', ic: 'bowl', dur: 14, pose: 'eat', n: { lapar: 2 }, cost: 5 },
  masak:   { l: 'Masak nasi goreng', ic: 'bowl', dur: 32, pose: 'cook', skill: 'masak', cost: 12, meal: 48, est: { lapar: 55 } },
  rendang: { l: 'Masak rendang', ic: 'bowl', dur: 80, pose: 'cook', skill: 'masak', cost: 35, meal: 75, req: ['masak', 3], est: { lapar: 60 }, auto: false },
  makan:   { l: 'Makan', ic: 'bowl', dur: 20, pose: 'eat', hidden: true },
  tidur:   { l: 'Tidur', ic: 'moon', dur: 620, pose: 'lie', n: { tenaga: .23 }, until: 'tenaga', sleep: true },
  tidurn:  { l: 'Tidur nyenyak', ic: 'moon', dur: 620, pose: 'lie', n: { tenaga: .29 }, until: 'tenaga', sleep: true },
  rebah:   { l: 'Rebahan sebentar', ic: 'moon', dur: 60, pose: 'lie', n: { tenaga: .15, hibur: .15 }, auto: false },
  pipis:   { l: 'Pakai toilet', ic: 'drop', dur: 8, pose: 'sit', n: { toilet: 14 }, until: 'toilet' },
  mandi:   { l: 'Mandi', ic: 'soap', dur: 25, pose: 'wash', n: { bersih: 4 }, until: 'bersih' },
  mandib:  { l: 'Berendam', ic: 'soap', dur: 45, pose: 'soak', n: { bersih: 2.6, hibur: .5, tenaga: .1 } },
  cuci:    { l: 'Cuci muka', ic: 'soap', dur: 6, pose: 'use', n: { bersih: 3 } },
  ganti:   { l: 'Ganti baju', ic: 'shirt', dur: 6, pose: 'use', n: { bersih: .8 }, auto: false },
  duduk:   { l: 'Duduk santai', ic: 'moon', dur: 40, pose: 'sit', n: { hibur: .25, tenaga: .07 }, guest: 1 },
  tv:      { l: 'Nonton TV', ic: 'note', dur: 60, pose: 'sit', n: { hibur: .75 }, watch: 1, guest: 1 },
  tvmasak: { l: 'Nonton acara masak', ic: 'bowl', dur: 60, pose: 'sit', n: { hibur: .4 }, skill: 'masak', watch: 1, auto: false },
  joget:   { l: 'Joget', ic: 'note', dur: 35, pose: 'dance', n: { hibur: 1.2, tenaga: -.08, sosial: .1 }, skill: 'bugar', rate: .4, guest: 1 },
  baca:    { l: 'Baca buku', ic: 'book', dur: 60, pose: 'read', n: { hibur: .4 }, skill: 'logika', guest: 1 },
  resep:   { l: 'Pelajari resep', ic: 'bowl', dur: 60, pose: 'read', n: {}, skill: 'masak', auto: false },
  gim:     { l: 'Main gim', ic: 'note', dur: 60, pose: 'type', n: { hibur: 1 } },
  lepas:   { l: 'Kerja lepas', ic: 'work', dur: 120, pose: 'type', n: { hibur: -.12 }, skill: 'logika', earn: 'lepas', auto: false },
  lukis:   { l: 'Melukis untuk dijual', ic: 'brush', dur: 120, pose: 'paint', n: { hibur: .25 }, skill: 'kreatif', cost: 15, earn: 'lukis', auto: false },
  gitar:   { l: 'Main gitar', ic: 'note', dur: 50, pose: 'guitar', n: { hibur: .8 }, skill: 'kreatif', guest: 1 },
  senam:   { l: 'Olahraga', ic: 'run', dur: 45, pose: 'gym', n: { hibur: .2, tenaga: -.15, bersih: -.4 }, skill: 'bugar', auto: false },
  pidato:  { l: 'Latihan bicara', ic: 'chat', dur: 45, pose: 'talk', n: {}, skill: 'karisma', auto: false },
  ikan:    { l: 'Beri makan ikan', ic: 'fish', dur: 15, pose: 'use', n: { hibur: 1.6 }, guest: 1 },
  ayun:    { l: 'Main ayunan', ic: 'note', dur: 40, pose: 'swing', n: { hibur: .9 }, guest: 1 },
  tanam:   { l: 'Tanam cabai', ic: 'leaf', dur: 15, pose: 'garden', n: { hibur: .3 }, cost: 10, plot: 'tanam', auto: false },
  siram:   { l: 'Siram tanaman', ic: 'drop', dur: 8, pose: 'garden', n: { hibur: .5 }, plot: 'siram', auto: false },
  panen:   { l: 'Panen dan jual', ic: 'leaf', dur: 15, pose: 'garden', n: { hibur: 1 }, plot: 'panen', auto: false },
  jalan:   { l: 'Jalan ke sini', ic: 'run', dur: 0, pose: 'idle', hidden: true },
  kerja:   { l: 'Bekerja', ic: 'work', dur: 0, pose: 'idle', hidden: true },
  pulang:  { l: 'Pulang', ic: 'run', dur: 0, pose: 'idle', hidden: true },
  pingsan: { l: 'Ketiduran di lantai', ic: 'moon', dur: 180, pose: 'lie', n: { tenaga: .15 }, hidden: true, sleep: true },
  elus:    { l: 'Elus kucing', ic: 'heart', dur: 10, pose: 'garden', n: { hibur: 1.6, sosial: .8 }, cat: 1, hidden: true },
};

// f = pertemanan, r = asmara; [berhasil, gagal]
const SOCIAL = {
  ngobrol:  { l: 'Ngobrol', f: [5, 3], easy: 1, ic: 'chat' },
  canda:    { l: 'Bercanda', f: [8, -4], ic: 'smile' },
  puji:     { l: 'Puji', f: [7, -2], ic: 'smile' },
  curhat:   { l: 'Curhat', f: [11, -2], need: r => r.f >= 30 || 'Belum cukup akrab', ic: 'heart' },
  goda:     { l: 'Goda', f: [2, -4], r: [10, -7], rom: 1, need: r => r.f >= 20 || 'Belum cukup akrab', ic: 'heart' },
  pacar:    { l: 'Ajak pacaran', f: [5, -5], r: [12, -12], rom: 1, need: r => r.s ? 'Sudah bersama' : r.r >= 45 || 'Asmara minimal 45', ic: 'heart', set: 'pacar' },
  nikah:    { l: 'Ajak menikah', f: [10, -5], r: [20, -10], rom: 1, need: r => r.s !== 'pacar' ? 'Harus pacaran dulu' : r.r >= 80 || 'Asmara minimal 80', ic: 'heart', set: 'nikah' },
  tinggal:  { l: 'Ajak tinggal serumah', f: [5, -3], need: r => r.f >= 70 || 'Pertemanan minimal 70', ic: 'home', guestOnly: 1, move: 1 },
  debat:    { l: 'Ajak berdebat', f: [-9, -12], easy: 1, ic: 'chat', skill: 'karisma' },
  usir:     { l: 'Minta pulang', f: [-1, -1], easy: 1, ic: 'run', guestOnly: 1, leave: 1 },
};

const NPCS = [
  { id: 'n1', name: 'Bu Ratmi', job: 'Pemilik warung', rom: false, look: { skin: 3, hair: 'hijab', hairc: '#c2417c', topc: '#7a3b8f', bot: 'rok', botc: '#4b2b63' } },
  { id: 'n2', name: 'Dimas', job: 'Pemusik kafe', rom: true, look: { skin: 2, hair: 'ikal', hairc: '#1d1512', topc: '#f2b632', bot: 'celana', botc: '#30425e' } },
  { id: 'n3', name: 'Yola', job: 'Penata rambut', rom: true, look: { skin: 1, hair: 'cepol', hairc: '#7b2f22', topc: '#19a3a3', bot: 'rok', botc: '#f3ede2' } },
  { id: 'n4', name: 'Pak Gito', job: 'Pensiunan guru', rom: false, look: { skin: 3, hair: 'peci', hairc: '#8d8d8d', topc: '#f5f1e8', bot: 'sarung', botc: '#2c6b57' } },
  { id: 'n5', name: 'Kirana', job: 'Fotografer', rom: true, look: { skin: 2, hair: 'panjang', hairc: '#1a1310', topc: '#e4572e', bot: 'celana', botc: '#24303f' } },
  { id: 'n6', name: 'Bagas', job: 'Montir motor', rom: true, look: { skin: 4, hair: 'pendek', hairc: '#17110e', topc: '#3b6fb5', bot: 'celana', botc: '#4a4038' } },
];

const SKIN = ['#f3cfae', '#e3b088', '#c98d62', '#a86d47', '#7b4b30'];
const HAIR = { pendek: 'Pendek', panjang: 'Panjang', cepol: 'Cepol', ikal: 'Ikal', hijab: 'Hijab', peci: 'Peci' };
const BOT = { celana: 'Celana', rok: 'Rok', sarung: 'Sarung' };
const CLOTH = ['#e8356d', '#f2b632', '#19a3a3', '#3b6fb5', '#f5f1e8', '#7a3b8f', '#e4572e', '#2b2f38'];
const HAIRC = ['#1a1310', '#4a2a1a', '#8a4b25', '#c2417c', '#19a3a3', '#8d8d8d'];
const ACC = ['#d9483b', '#1f7a8c', '#e9a820', '#7b4f9d', '#4c7a45', '#ece5d8'];

const CATS = { santai: 'Santai', dapur: 'Dapur', kamar: 'Kamar', mandi: 'Mandi', hobi: 'Hobi', taman: 'Taman', dekor: 'Dekorasi' };
// w x d petak; flat = tidak menghalangi jalan; wall = digantung di tembok; deco = nilai kenyamanan
const ITEMS = {
  sofa:    { l: 'Sofa dua dudukan', p: 750, c: 'santai', w: 2, d: 1, acts: ['duduk'], seat: 1, slots: [[-.42, .08, .42], [.42, .08, .42]], deco: 2 },
  rotan:   { l: 'Kursi rotan', p: 280, c: 'santai', w: 1, d: 1, acts: ['duduk'], seat: 1, slots: [[0, .06, .42]], deco: 1 },
  tv:      { l: 'Televisi', p: 1100, c: 'santai', w: 2, d: 1, acts: ['tv', 'tvmasak'], elec: 1 },
  radio:   { l: 'Radio', p: 260, c: 'santai', w: 1, d: 1, acts: ['joget'], elec: 1 },
  meja:    { l: 'Meja makan', p: 420, c: 'dapur', w: 2, d: 1, acts: [], deco: 1 },
  kursi:   { l: 'Kursi makan', p: 110, c: 'dapur', w: 1, d: 1, acts: ['duduk'], seat: 1, slots: [[0, .02, .44]] },
  kulkas:  { l: 'Kulkas', p: 850, c: 'dapur', w: 1, d: 1, acts: ['camilan'], elec: 1 },
  kompor:  { l: 'Kompor', p: 600, c: 'dapur', w: 1, d: 1, acts: ['masak', 'rendang'] },
  konter:  { l: 'Meja dapur', p: 190, c: 'dapur', w: 1, d: 1, acts: [] },
  bakcuci: { l: 'Bak cuci', p: 280, c: 'dapur', w: 1, d: 1, acts: ['cuci'] },
  kasur:   { l: 'Kasur tunggal', p: 500, c: 'kamar', w: 1, d: 2, acts: ['tidur', 'rebah'], slots: [[0, .78, .5]] },
  kasur2:  { l: 'Kasur besar', p: 1400, c: 'kamar', w: 2, d: 2, acts: ['tidurn', 'rebah'], slots: [[-.45, .78, .55], [.45, .78, .55]], deco: 2 },
  lemari:  { l: 'Lemari baju', p: 450, c: 'kamar', w: 1, d: 1, acts: ['ganti'] },
  toilet:  { l: 'Kloset', p: 350, c: 'mandi', w: 1, d: 1, acts: ['pipis'], slots: [[0, .1, .42]] },
  bak:     { l: 'Bak mandi dan gayung', p: 320, c: 'mandi', w: 1, d: 1, acts: ['mandi'] },
  bathtub: { l: 'Bak rendam', p: 1300, c: 'mandi', w: 1, d: 2, acts: ['mandib'], slots: [[0, .1, .22]], deco: 2 },
  wastafel:{ l: 'Wastafel', p: 240, c: 'mandi', w: 1, d: 1, acts: ['cuci'] },
  buku:    { l: 'Rak buku', p: 480, c: 'hobi', w: 1, d: 1, acts: ['baca', 'resep'], deco: 1 },
  komputer:{ l: 'Meja komputer', p: 1600, c: 'hobi', w: 1, d: 1, acts: ['gim', 'lepas'], elec: 1 },
  kanvas:  { l: 'Kanvas lukis', p: 380, c: 'hobi', w: 1, d: 1, acts: ['lukis'], deco: 1 },
  gitar:   { l: 'Gitar', p: 340, c: 'hobi', w: 1, d: 1, acts: ['gitar'], deco: 1 },
  matras:  { l: 'Matras olahraga', p: 220, c: 'hobi', w: 1, d: 2, acts: ['senam'], flat: 1, on: 1 },
  cermin:  { l: 'Cermin berdiri', p: 260, c: 'hobi', w: 1, d: 1, acts: ['pidato'], deco: 1 },
  petak:   { l: 'Petak cabai', p: 120, c: 'taman', w: 1, d: 1, acts: ['tanam', 'siram', 'panen'] },
  kolam:   { l: 'Kolam ikan', p: 900, c: 'taman', w: 2, d: 2, acts: ['ikan'], deco: 4 },
  ayunan:  { l: 'Ayunan kayu', p: 650, c: 'taman', w: 2, d: 1, acts: ['ayun'], slots: [[0, .05, .45]], deco: 2 },
  bangku:  { l: 'Bangku taman', p: 230, c: 'taman', w: 2, d: 1, acts: ['duduk'], seat: 1, slots: [[-.42, .05, .42], [.42, .05, .42]], deco: 1 },
  pisang:  { l: 'Pohon pisang', p: 180, c: 'taman', w: 1, d: 1, acts: [], deco: 2 },
  melati:  { l: 'Semak melati', p: 90, c: 'taman', w: 1, d: 1, acts: [], deco: 2 },
  lampu:   { l: 'Lampu lantai', p: 160, c: 'dekor', w: 1, d: 1, acts: [], lamp: 1.7, elec: 1, deco: 1 },
  lampion: { l: 'Lampu taman', p: 140, c: 'dekor', w: 1, d: 1, acts: [], lamp: 1.1, elec: 1, deco: 1 },
  tanaman: { l: 'Tanaman pot', p: 95, c: 'dekor', w: 1, d: 1, acts: [], deco: 2 },
  karpet:  { l: 'Karpet tenun', p: 240, c: 'dekor', w: 2, d: 2, acts: [], flat: 1, deco: 3 },
  lukisan: { l: 'Lukisan dinding', p: 300, c: 'dekor', w: 1, d: 1, acts: [], flat: 1, wall: 1, deco: 3 },
  jam:     { l: 'Jam dinding', p: 80, c: 'dekor', w: 1, d: 1, acts: [], flat: 1, wall: 1, deco: 1 },
};
const FLOORS = { tegel: 'Tegel kunci', kayu: 'Papan kayu', putih: 'Keramik putih', teraso: 'Teraso', bata: 'Bata', batu: 'Batu taman' };
const WALLC = ['#f6e7c8', '#8fcfd0', '#f2a7a0', '#f7f5ef', '#e9c25a', '#a9b8e0'];

const GOALS = [
  ['masak1', 'Masak makanan sendiri', 100], ['kenal', 'Ngobrol dengan tetangga', 100], ['kerja', 'Dapatkan pekerjaan', 150],
  ['hias', 'Beli satu barang baru', 100], ['cabai', 'Panen cabai', 200], ['skill3', 'Capai keahlian tingkat 3', 250],
  ['teman', 'Punya sahabat (pertemanan 60)', 300], ['lukis', 'Jual satu lukisan', 250], ['naik', 'Naik jabatan', 400],
  ['kucing', 'Pelihara kucing', 200], ['pacar', 'Punya pacar', 400], ['serumah', 'Punya teman serumah', 500],
  ['kaya', 'Kumpulkan Rp10.000.000', 800], ['skill8', 'Capai keahlian tingkat 8', 1000], ['puncak', 'Capai puncak karier', 2000],
];
