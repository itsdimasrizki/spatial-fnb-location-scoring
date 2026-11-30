# Spatial FnB Location Scoring (UMKM Kuliner GPS)

Aplikasi web berbasis analisis geospasial untuk pencarian UMKM kuliner terdekat (*Location-Based Service* / LBS) dan rekomendasi lokasi strategis pembukaan usaha kuliner baru (*Geospatial Intelligence* / GEOINT).

Sistem ini berjalan sepenuhnya di sisi klien (*100% client-side frontend*) tanpa server backend atau database eksternal. Data titik usaha kuliner (*Point of Interest*) diambil secara langsung dari OpenStreetMap melalui Overpass API, sedangkan data interaksi dan minat pengguna disimpan pada `localStorage` peramban.

---

## Daftar Isi

1. [Gambaran Umum Sistem](#gambaran-umum-sistem)
2. [Metodologi & Perhitungan Spasial](#metodologi--perhitungan-spasial)
3. [Arsitektur Data & Failover API](#arsitektur-data--failover-api)
4. [Spesifikasi Teknis](#spesifikasi-teknis)
5. [Struktur Direktori](#struktur-direktori)
6. [Instalasi & Penggunaan](#instalasi--penggunaan)
7. [Pengujian](#pengujian)
8. [Deployment](#deployment)

---

## Gambaran Umum Sistem

Aplikasi terdiri dari dua modul utama yang terintegrasi:

### 1. Modul Pencarian Kuliner (LBS) — Rute `/`
- **Deteksi Lokasi GPS**: Menggunakan HTML5 Geolocation API (`enableHighAccuracy: true`) untuk membaca koordinat dan radius akurasi perangkat. Jika izin lokasi ditolak atau perangkat tidak mendukung GPS, sistem otomatis menggunakan titik tengah default di Yogyakarta (`-7.7956, 110.3695`).
- **Filter Radius & Kategori**: Mendukung pencarian dengan radius `500 m`, `1 km`, `2 km`, `3 km`, hingga `5 km` serta filter kategori spesifik (`Semua Kuliner`, `Restoran`, `Fast Food`, `Kafe`, `Food Court`).
- **Peta Interaktif & Clustering**: Menampilkan posisi pengguna, lingkaran radius pencarian, dan pengelompokan marker (*marker clustering*) untuk menjaga performa render peta.
- **Navigasi & Sinkronisasi Daftar-Peta**: Memilih item dari daftar hasil akan menggeser viewport peta (`flyTo`) dan membuka popup informasi UMKM beserta tautan rute Google Maps.

### 2. Modul Analisis Lokasi Strategis (GEOINT) — Rute `/analysis`
- **Heatmap Kepadatan Kompetitor**: Visualisasi tingkat kepadatan usaha kuliner eksisting dari data OpenStreetMap dalam radius 3 km.
- **Heatmap Minat Konsumen (Demand)**: Visualisasi distribusi spasial dari riwayat interaksi pengguna (`gps_detect`, `search`, `click_marker`, `click_route`). Tersedia fitur generator data simulasi (500 titik terklaster) untuk keperluan pengujian dan demonstrasi.
- **Pemetaan & Perangkingan Zona**: Membagi area kajian pada viewport peta menjadi sel grid berukuran 200m x 200m, menghitung skor kelayakan tiap sel, menampilkan poligon warna pada peta, dan menyusun daftar **Top 10 Zona Potensial**.

---

## Metodologi & Perhitungan Spasial

### 1. Perhitungan Jarak (Haversine)
Jarak permukaan bumi antara dua titik koordinat $(\phi_1, \lambda_1)$ dan $(\phi_2, \lambda_2)$ dihitung menggunakan formula Haversine dengan jari-jari bumi $R = 6.371.000\text{ meter}$:

$$a = \sin^2\left(\frac{\Delta\phi}{2}\right) + \cos(\phi_1)\cdot\cos(\phi_2)\cdot\sin^2\left(\frac{\Delta\lambda}{2}\right)$$

$$d = 2R \cdot \text{atan2}\left(\sqrt{a}, \sqrt{1-a}\right)$$

### 2. Pembentukan Grid Spasial (`generateGrid`)
Area batas peta (*bounding box*: `south`, `north`, `west`, `east`) dibagi menjadi matriks sel berukuran dasar `200m x 200m`:
- Konversi langkah lintang: $\Delta\text{lat} = \frac{\text{cellSize}}{111.320}$
- Konversi langkah bujur (dikoreksi terhadap lintang): $\Delta\text{lng} = \frac{\text{cellSize}}{111.320 \times \cos(\text{lat})}$
- **Proteksi Batas Sel (`MAX_GRID_CELLS = 2500`)**: Apabila pengguna memperkecil skala peta (*zoom out* ekstrem) hingga estimasi jumlah sel melebihi 2.500 sel, ukuran sel disesuaikan secara proporsional agar kalkulasi tetap selesai secara instan tanpa membekukan *main thread* peramban.

### 3. Model Scoring Kelayakan Lokasi (`useScoring`)
Untuk setiap titik pusat sel grid, sistem menghitung jumlah kompetitor ($N_{\text{kompetitor}}$) dan jumlah interaksi konsumen ($N_{\text{visit}}$) dalam radius evaluasi **400 meter**:

- **Skor Permintaan (Demand Score)**:
  $$S_{\text{demand}} = \min\left(\frac{N_{\text{visit}}}{50}, 1.0\right)$$

- **Skor Peluang Kompetisi (Competition Score)**:
  $$S_{\text{competition}} = \max\left(1.0 - \frac{N_{\text{kompetitor}}}{10}, 0.0\right)$$

- **Skor Akhir (Skala 0 – 100)**:
  $$\text{Score} = \left(0.6 \times S_{\text{demand}} + 0.4 \times S_{\text{competition}}\right) \times 100$$

Sel yang tidak memiliki aktivitas sama sekali ($N_{\text{kompetitor}} = 0$ dan $N_{\text{visit}} = 0$) dieliminasi dari hasil rekomendasi.

### 4. Klasifikasi Skor Zona

| Rentang Skor | Kategori | Kode Warna |
| :--- | :--- | :--- |
| `75.0 – 100` | Sangat Potensial | `#2ecc71` (Hijau) |
| `50.0 – 74.9` | Potensial | `#f1c40f` (Kuning) |
| `25.0 – 49.9` | Cukup | `#e67e22` (Oranye) |
| `0.0 – 24.9` | Kurang Potensial | `#e74c3c` (Merah) |

---

## Arsitektur Data & Failover API

Karena aplikasi berkomunikasi langsung dengan layanan publik Overpass API dari peramban, layer client (`useOverpass.js`) menerapkan beberapa mekanisme keandalan:

1. **Multi-Mirror Failover**: Jika server utama mengalami gangguan atau batas kapasitas (*rate-limit* / *gateway timeout*), permintaan secara otomatis dialihkan ke mirror berikutnya dengan batas waktu (*timeout*) 10 detik per mirror:
   - `https://overpass-api.de/api/interpreter`
   - `https://maps.mail.ru/osm/tools/overpass/api/interpreter`
   - `https://overpass.private.coffee/api/interpreter`
   - `https://overpass.kumi.systems/api/interpreter`
2. **In-Memory Caching & Request Deduplication**: Hasil kueri disimpan di memori selama 5 menit berdasarkan kunci koordinat, radius, dan kategori. Permintaan identik yang berjalan bersamaan (*in-flight*) berbagi satu Promise yang sama untuk mencegah duplikasi trafik jaringan.
3. **Deduplikasi Spasial POI**: Elemen OpenStreetMap bertipe `node`, `way`, dan `relation` dinormalisasi ke titik koordinat tunggal dan dideduplikasi dalam ambang batas `0.0001` derajat (~11 meter).

---

## Spesifikasi Teknis

- **Framework UI**: React 19, React Router DOM v7
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **Engine Peta & Visualisasi**: Leaflet 1.9, React-Leaflet 5, `leaflet.heat`, `react-leaflet-cluster`
- **Testing**: Vitest 3, React Testing Library, jsdom

---

## Struktur Direktori

```text
spatial-fnb-location-scoring/
├── umkm-kuliner-gps/                  # Workspace utama aplikasi frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── AnalysisSidebar.jsx    # Kontrol layer, statistik, dan aksi analisis
│   │   │   ├── HeatmapLayer.jsx       # Wrapper React-Leaflet untuk leaflet.heat
│   │   │   ├── KulinerMarkers.jsx     # Marker cluster POI kuliner dan popup detail
│   │   │   ├── Legend.jsx             # Legenda klasifikasi warna skor zona
│   │   │   ├── Navbar.jsx             # Navigasi halaman Pencarian dan Analisis
│   │   │   ├── ResultList.jsx         # Daftar kartu hasil pencarian UMKM
│   │   │   ├── SearchSidebar.jsx      # Kontrol GPS, filter radius/kategori, dan hasil
│   │   │   ├── TopZonesList.jsx       # Daftar peringkat 10 zona terbaik
│   │   │   ├── UserMarker.jsx         # Marker lokasi GPS pengguna dan lingkaran akurasi
│   │   │   └── ZoneRectangles.jsx     # Render grid zona rekomendasi pada peta
│   │   ├── hooks/
│   │   │   ├── useGeolocation.js      # Hook deteksi lokasi HTML5 Geolocation
│   │   │   ├── useOverpass.js         # Client Overpass API (failover, cache, parser)
│   │   │   ├── useScoring.js          # Kalkulasi skor zona spasial
│   │   │   └── useVisitStore.js       # Manajemen riwayat interaksi di localStorage
│   │   ├── pages/
│   │   │   ├── HomePage.jsx           # Halaman utama pencarian kuliner (LBS)
│   │   │   └── AnalysisPage.jsx       # Halaman analisis lokasi strategis (GEOINT)
│   │   ├── utils/
│   │   │   ├── constants.js           # Konstanta koordinat, endpoint, dan gradien warna
│   │   │   ├── formatters.js          # Formatter jarak dan klasifikasi label skor
│   │   │   ├── grid.js                # Generator matriks grid koordinat 200m x 200m
│   │   │   └── haversine.js           # Fungsi perhitungan jarak Haversine
│   │   ├── App.jsx                    # Konfigurasi routing aplikasi
│   │   └── main.jsx                   # Entry point React
│   ├── index.html
│   ├── package.json
│   ├── vercel.json                    # Konfigurasi rewrite SPA untuk Vercel
│   └── vite.config.js
└── package.json                       # Konfigurasi workspace root
```

---

## Instalasi & Penggunaan

Pastikan Node.js (versi 18 atau lebih baru) dan npm telah terpasang.

1. **Instalasi dependensi** (dapat dijalankan langsung dari direktori root):
   ```bash
   npm install
   ```
   Atau instalasi langsung pada sub-direktori aplikasi:
   ```bash
   npm --prefix umkm-kuliner-gps install
   ```

2. **Menjalankan server pengembangan**:
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan di `http://localhost:5173`.

3. **Membuat build produksi**:
   ```bash
   npm run build
   ```
   Hasil kompilasi statis akan disimpan di `umkm-kuliner-gps/dist/`.

4. **Meninjau hasil build produksi**:
   ```bash
   npm run preview
   ```

---

## Pengujian

Seluruh fungsi utilitas spasial, custom hooks, komponen UI, mekanisme failover API, dan alur navigasi diuji menggunakan Vitest dan React Testing Library.

Menjalankan seluruh pengujian dari root repository:
```bash
npm test
```

Cakupan pengujian meliputi:
- `constants.test.js`: Validasi konstanta aplikasi dan daftar endpoint mirror Overpass.
- `spatial.test.js`: Akurasi jarak Haversine, pembentukan grid 200m, pembatasan jumlah sel maksimum (`MAX_GRID_CELLS`), dan klasifikasi skor.
- `useGeolocation.test.js`: Resolusi koordinat GPS, pembulatan akurasi, dan fallback ke titik default saat izin lokasi ditolak.
- `useOverpass.test.js`: Parsing elemen OSM, filter kategori spesifik, failover antar-mirror, caching, dan deduplikasi request paralel.
- `useVisitStore.test.js`: Pencatatan interaksi ke `localStorage`, pembersihan data, dan pembangkitan 500 titik simulasi.
- `useScoring.test.js`: Perhitungan formula bobot 60% demand dan 40% kompetisi serta pengurutan skor zona.
- `HeatmapLayer.test.jsx`, `SearchSidebar.test.jsx`, `AnalysisSidebar.test.jsx`, `App.test.jsx`: Pengujian komponen antarmuka, penanganan pesan galat, sinkronisasi popup peta, dan integrasi antar-halaman.

---

## Deployment

Aplikasi dapat di-deploy ke layanan hosting statis seperti Vercel:

1. Hubungkan repositori ke Vercel.
2. Atur **Root Directory** ke `umkm-kuliner-gps`.
3. Gunakan preset **Vite** dengan perintah build `npm run build` dan direktori output `dist`.
4. Berkas `umkm-kuliner-gps/vercel.json` telah dikonfigurasi untuk mengarahkan seluruh rute (`/` dan `/analysis`) ke `index.html`.
