# 🍜 UMKM Kuliner GPS

**Sistem Rekomendasi Penentuan Lokasi Strategis UMKM Kuliner Berbasis Analisis Kepadatan Spasial (GEOINT) dan Layanan Berbasis Lokasi (LBS).**

Aplikasi web **100% frontend** (React + Vite, tanpa backend/database) yang memanfaatkan **HTML5 Geolocation API** dan **OpenStreetMap Overpass API** untuk mencari UMKM kuliner terdekat sekaligus menganalisis kelayakan lokasi usaha berbasis grid 200m × 200m.

---

## ✨ Fitur Utama

1. **Pencarian Kuliner Terdekat — LBS (`/`)**
   - Deteksi posisi GPS otomatis (dengan fallback ke koordinat Yogyakarta `[-7.7956, 110.3695]`).
   - Filter radius (`500 m` – `5 km`) dan kategori (`Semua Kuliner`, `Restoran`, `Fast Food`, `Kafe`, `Food Court`).
   - Pengambilan data POI real-time dari Overpass API, diurutkan berdasarkan jarak **Haversine**, lengkap dengan marker cluster & rute Google Maps.

2. **Analisis Lokasi Strategis — GEOINT (`/analysis`)**
   - **Heatmap Kompetitor** (biru → kuning → merah) dari data POI OpenStreetMap.
   - **Heatmap Minat Konsumen** (ungu → hijau → kuning → putih) dari riwayat interaksi pengguna di `localStorage` (`umkm_user_visits`).
   - **Generator Simulasi 500 Titik** untuk demo/presentasi.
   - **Grid Scoring 200m × 200m** (radius evaluasi 400m) dengan formula `60% Demand + 40% Competition` dan daftar **Top 10 Zona Potensial**.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite 6, React Router DOM
- **Peta & Spasial**: Leaflet, `react-leaflet`, `leaflet.heat`, `react-leaflet-cluster`
- **Styling & Icons**: TailwindCSS v4 (`@tailwindcss/vite`), `lucide-react`
- **Data & Storage**: Overpass API (OpenStreetMap), `localStorage`
- **Testing**: Vitest, React Testing Library, jsdom

---

## 🚀 Cara Menjalankan Lokal

Dari folder `umkm-kuliner-gps/`:
```bash
npm install --legacy-peer-deps
npm run dev
```

Atau langsung dari root repository (`spatial-fnb-location-scoring/`):
```bash
npm run dev
```

### Perintah Lainnya
- `npm test` — Menjalankan unit & integration test (Vitest)
- `npm run build` — Build production ke `umkm-kuliner-gps/dist/`
- `npm run preview` — Preview hasil build production

---

## ☁️ Deploy ke Vercel

Aplikasi ini **100% frontend** (tidak membutuhkan backend/database di Railway atau server lain).

1. Push repository ke GitHub/GitLab/Bitbucket.
2. Import project di **Vercel**, lalu atur **Root Directory** ke `umkm-kuliner-gps`.
3. Framework Preset akan otomatis terdeteksi sebagai **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
4. File `vercel.json` sudah disiapkan agar routing SPA (`/analysis`) tidak 404 saat di-refresh.
