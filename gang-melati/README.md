# Gang Melati

Game simulasi kehidupan 3D orisinal berlatar gang kampung, berjalan langsung di peramban (tanpa proses build).

Menjalankan: `python3 -m http.server` di folder ini, lalu buka `http://localhost:8000`.

- `js/data.js`: kebutuhan, karier, barang, aksi, tetangga, impian (ubah angka dan tambah isi di sini)
- `js/models.js`: model 3D barang dan orang, serta animasi
- `js/world.js`: kamera, tembok, lantai, cahaya
- `js/sim.js`: aturan simulasi
- `js/ui.js`, `js/build.js`, `js/main.js`: antarmuka, mode bangun, masukan dan penyimpanan
- `lib/three.min.js`: Three.js 0.160.0 (lisensi MIT)

Permainan tersimpan di localStorage peramban.
