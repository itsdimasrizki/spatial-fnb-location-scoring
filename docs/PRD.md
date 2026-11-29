# PRD — Sistem Rekomendasi Lokasi Strategis UMKM Kuliner
## React + Vite · 100% Frontend · Tanpa Database

---

## Ringkasan Projek

| Item | Detail |
|---|---|
| **Judul** | Sistem Rekomendasi Penentuan Lokasi Strategis UMKM Kuliner Berbasis Analisis Kepadatan Spasial dan Layanan Berbasis Lokasi |
| **Tim** | Dimas Rizki Ardiansyah (123240123) · Zaky Mubarok Aljauhari (123240107) |
| **Mata Kuliah** | Global Positioning System (GPS) — IF-B, Semester 5 |
| **Stack** | React + Vite + react-leaflet + TailwindCSS |
| **Data Source** | Overpass API (OpenStreetMap) — real-time, gratis, dinamis, tanpa API key |
| **Storage** | `localStorage` browser (untuk data titik kunjungan user) |

---

## Latar Belakang & Tujuan

### Masalah
1. **Pelaku UMKM** sering kesulitan menentukan lokasi sewa ruko/lapak baru yang ramai calon pembeli namun belum terlalu padat kompetitor sejenis.
2. **Pelancong & warga sekitar** kesulitan menemukan UMKM kuliner di sekitar mereka sebagai rekomendasi destinasi.

### Solusi
Aplikasi web berbasis React + Vite yang memanfaatkan **GPS perangkat** (HTML5 Geolocation API) dan **data OpenStreetMap real-time** (Overpass API) untuk:
1. **Sisi LBS (Location-Based Service):** Mendeteksi koordinat user, menampilkan kuliner terdekat berdasarkan radius, dan mencatat titik interaksi pengguna.
2. **Sisi GEOINT (Geospatial Intelligence):** Memetakan kepadatan kompetitor (heatmap), memetakan kepadatan minat konsumen (heatmap), dan menghitung **skor kelayakan lokasi** berbasis grid agar terlihat area dengan permintaan tinggi namun persaingan rendah.

---

## Arsitektur Sistem

```mermaid
flowchart TD
    subgraph Client["React App (Vite Build)"]
        A["React + React Router"]
        B["react-leaflet (Peta)"]
        C["leaflet.heat (Heatmap)"]
        D["Custom Hooks"]
        E["TailwindCSS"]
    end

    subgraph Hooks["Custom Hooks"]
        H1["useGeolocation()"]
        H2["useOverpass()"]
        H3["useVisitStore()"]
        H4["useScoring()"]
    end

    subgraph External["API Eksternal (Gratis, No Key)"]
        F["Overpass API\nhttps://overpass-api.de"]
        G["OSM Tile Server"]
    end

    subgraph Storage["Browser Storage"]
        S["localStorage\n(data kunjungan)"]
    end

    A --> B
    A --> D
    D --> H1
    D --> H2
    D --> H3
    D --> H4
    H1 -->|"navigator.geolocation"| B
    H2 -->|"fetch() POST"| F
    H3 --> S
    B --> G
    B --> C
```

---

## Tech Stack

| Layer | Teknologi | Alasan |
|---|---|---|
| **Build Tool** | Vite | HMR cepat, konfigurasi ringan |
| **UI Framework** | React | Component-based, modular |
| **Routing** | `react-router-dom` | Navigasi halaman Pencarian & Analisis |
| **Peta** | `leaflet` + `react-leaflet` | Peta interaktif open-source tanpa API key |
| **Heatmap** | `leaflet.heat` | Plugin visualisasi kepadatan (heatmap) |
| **Marker Cluster** | `react-leaflet-cluster` | Mengelompokkan marker yang berdekatan |
| **Styling** | TailwindCSS (`@tailwindcss/vite`) | Styling cepat & responsif |
| **Icons** | `lucide-react` | Icon ringan & modern |
| **Data POI Kuliner** | Overpass API (OpenStreetMap) | Dinamis, real-time, tanpa database |
| **Storage Kunjungan** | `localStorage` | Built-in browser, tanpa backend |

---

## Component Tree

```mermaid
flowchart TD
    App["App.jsx\n(Router)"]
    
    App --> Layout["Layout.jsx\n(Navbar + Outlet)"]
    
    Layout --> Home["HomePage.jsx\n(Pencarian LBS)"]
    Layout --> Analysis["AnalysisPage.jsx\n(Analisis GEOINT)"]
    
    Home --> MapContainer["MapView / MapContainer\n(react-leaflet)"]
    Home --> Sidebar["SearchSidebar.jsx"]
    Sidebar --> RadiusSelector["RadiusSelector.jsx"]
    Sidebar --> ResultList["ResultList.jsx"]
    ResultList --> ResultItem["ResultItem.jsx"]
    
    Analysis --> MapContainer2["MapContainer\n(react-leaflet)"]
    Analysis --> AnalysisSidebar["AnalysisSidebar.jsx"]
    AnalysisSidebar --> LayerToggle["LayerToggles.jsx"]
    AnalysisSidebar --> TopZones["TopZonesList.jsx"]
    AnalysisSidebar --> Legend["Legend.jsx"]
    
    MapContainer --> UserMarker["UserMarker.jsx"]
    MapContainer --> KulinerMarkers["KulinerMarkers.jsx"]
    MapContainer --> RadiusCircle["Circle (Radius)"]
    MapContainer2 --> HeatmapLayer["HeatmapLayer.jsx"]
    MapContainer2 --> ZoneRects["ZoneRectangles.jsx"]
```

---

## Struktur Folder

```
umkm-kuliner-gps/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx                  # Entry point React (import leaflet.css!)
│   ├── App.jsx                   # Router setup
│   ├── index.css                 # Tailwind import (@import "tailwindcss";)
│   │
│   ├── components/
│   │   ├── Layout.jsx            # Navbar + main content wrapper
│   │   ├── UserMarker.jsx        # Marker lokasi GPS user
│   │   ├── KulinerMarkers.jsx    # Marker cluster UMKM kuliner
│   │   ├── HeatmapLayer.jsx      # Wrapper leaflet.heat untuk React
│   │   ├── ZoneRectangles.jsx    # Rectangle zona rekomendasi + popup skor
│   │   ├── SearchSidebar.jsx     # Sidebar pencarian (radius, kategori)
│   │   ├── AnalysisSidebar.jsx   # Sidebar analisis (toggles, top zona)
│   │   ├── ResultList.jsx        # Daftar hasil pencarian
│   │   ├── TopZonesList.jsx      # Daftar top zona potensial
│   │   └── Legend.jsx            # Legenda warna skor
│   │
│   ├── pages/
│   │   ├── HomePage.jsx          # Halaman pencarian LBS
│   │   └── AnalysisPage.jsx      # Halaman analisis GEOINT
│   │
│   ├── hooks/
│   │   ├── useGeolocation.js     # GPS detection hook
│   │   ├── useOverpass.js        # Fetch data Overpass API
│   │   ├── useVisitStore.js      # localStorage kunjungan + simulasi
│   │   └── useScoring.js         # Grid scoring algorithm
│   │
│   └── utils/
│       ├── haversine.js          # Fungsi hitung jarak (meter)
│       ├── grid.js               # Grid generator
│       ├── formatters.js         # Format jarak, label skor, kapitalisasi
│       └── constants.js          # Default center, radius, gradient
│
└── README.md
```

---

## Panduan Setup Project (Step-by-Step)

### 1. Inisialisasi Vite + React
```bash
npm create vite@latest umkm-kuliner-gps -- --template react
cd umkm-kuliner-gps
```

### 2. Install Dependencies
```bash
npm install react-router-dom leaflet react-leaflet leaflet.heat react-leaflet-cluster lucide-react
npm install -D tailwindcss @tailwindcss/vite
```

### 3. Konfigurasi Tailwind v4 di `vite.config.js`
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

Di `src/index.css`:
```css
@import "tailwindcss";

html, body, #root {
  height: 100%;
  margin: 0;
  padding: 0;
}
```

Di `src/main.jsx`, pastikan CSS Leaflet & MarkerCluster di-import:
```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'leaflet/dist/leaflet.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.Default.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

---

## Spesifikasi Fungsional & Kode Referensi

---

### F1 — Konstanta & Konfigurasi (`src/utils/constants.js`)

```javascript
export const DEFAULT_CENTER = [-7.7956, 110.3695]; // Yogyakarta (bisa diubah sesuai lokasi)
export const DEFAULT_ZOOM = 14;

export const RADIUS_OPTIONS = [
  { label: '500 m', value: 500 },
  { label: '1 km', value: 1000 },
  { label: '2 km', value: 2000 },
  { label: '3 km', value: 3000 },
  { label: '5 km', value: 5000 },
];

export const KATEGORI_OPTIONS = [
  { label: 'Semua Kuliner', value: 'all' },
  { label: 'Restoran', value: 'restaurant' },
  { label: 'Fast Food', value: 'fast_food' },
  { label: 'Kafe', value: 'cafe' },
  { label: 'Food Court', value: 'food_court' },
];

export const VISITS_STORAGE_KEY = 'umkm_user_visits';

export const COMPETITOR_HEAT_GRADIENT = {
  0.2: '#313695',
  0.4: '#4575b4',
  0.5: '#74add1',
  0.6: '#fee08b',
  0.8: '#f46d43',
  1.0: '#a50026',
};

export const DEMAND_HEAT_GRADIENT = {
  0.2: '#440154',
  0.4: '#31688e',
  0.6: '#35b779',
  0.8: '#fde725',
  1.0: '#ffffff',
};
```

---

### F2 — Deteksi Lokasi Pengguna via GPS (`src/hooks/useGeolocation.js`)

- Menggunakan HTML5 Geolocation API (`navigator.geolocation.getCurrentPosition`).
- Opsi `enableHighAccuracy: true`, `timeout: 10000`, `maximumAge: 0`.
- Jika user menolak izin GPS atau browser tidak mendukung, otomatis fallback ke `DEFAULT_CENTER`.
- Menyimpan `{ position: { lat, lng }, accuracy, loading, error }`.

```javascript
import { useState, useCallback } from 'react';
import { DEFAULT_CENTER } from '../utils/constants';

export function useGeolocation() {
  const [position, setPosition] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('GPS tidak didukung browser ini');
      setPosition({ lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] });
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy: acc } = pos.coords;
        setPosition({ lat: latitude, lng: longitude });
        setAccuracy(Math.round(acc));
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setPosition({ lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] });
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  return { position, accuracy, loading, error, detectLocation };
}
```

> [!NOTE]
> Browser hanya mengizinkan akses GPS pada origin aman (`https://` atau `http://localhost`). Saat demo di HP lewat jaringan lokal, deploy dulu ke Vercel/Netlify/GitHub Pages agar berjalan lewat HTTPS.

---

### F3 — Pencarian Kuliner Dinamis via Overpass API (`src/hooks/useOverpass.js`)

- Endpoint: `https://overpass-api.de/api/interpreter` (gratis, tanpa API key).
- Menggunakan filter `around:${radius},${lat},${lng}` untuk mengambil node/way/relation bertag `restaurant`, `fast_food`, `cafe`, `food_court`, serta `shop~"bakery|confectionery"`.
- Menghitung jarak ke user dengan **Haversine**, mengurutkan dari yang terdekat, dan melakukan deduplikasi koordinat yang berdekatan.

```javascript
import { useState, useCallback } from 'react';
import { haversine } from '../utils/haversine';

export function useOverpass() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchKuliner = useCallback(async (lat, lng, radius = 3000, kategori = 'all') => {
    setLoading(true);
    setError(null);

    const amenityFilter =
      kategori === 'all'
        ? '"amenity"~"restaurant|fast_food|cafe|food_court"'
        : `"amenity"="${kategori}"`;

    const query = `
      [out:json][timeout:25];
      (
        nwr[${amenityFilter}](around:${radius},${lat},${lng});
        nwr["shop"~"bakery|confectionery"](around:${radius},${lat},${lng});
      );
      out center;
    `;

    try {
      const res = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}: Gagal mengambil data`);

      const json = await res.json();

      const parsed = json.elements
        .map((el) => ({
          id: el.id,
          type: el.type,
          nama: el.tags?.name || 'Tanpa Nama',
          kategori: el.tags?.amenity || el.tags?.shop || 'unknown',
          cuisine: el.tags?.cuisine || '-',
          latitude: el.lat || el.center?.lat,
          longitude: el.lon || el.center?.lon,
          alamat: el.tags?.['addr:street'] || '-',
          jamBuka: el.tags?.opening_hours || '-',
          phone: el.tags?.phone || '-',
        }))
        .filter((item) => item.latitude && item.longitude)
        .map((item) => ({
          ...item,
          jarak: haversine(lat, lng, item.latitude, item.longitude),
        }))
        .sort((a, b) => a.jarak - b.jarak)
        .filter(
          (item, idx, arr) =>
            idx ===
            arr.findIndex(
              (t) =>
                Math.abs(t.latitude - item.latitude) < 0.0001 &&
                Math.abs(t.longitude - item.longitude) < 0.0001
            )
        );

      setData(parsed);
      setLoading(false);
      return parsed;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      return [];
    }
  }, []);

  return { data, loading, error, fetchKuliner };
}
```

---

### F4 — Haversine, Grid Generator, & Formatters

#### `src/utils/haversine.js`
```javascript
export function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Radius bumi (meter)
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
```

#### `src/utils/grid.js`
```javascript
export function generateGrid(bounds, cellSizeMeters = 200) {
  const grid = [];
  const latStep = cellSizeMeters / 111320;

  let lat = bounds.south;
  while (lat < bounds.north) {
    const lngStep = cellSizeMeters / (111320 * Math.cos((lat * Math.PI) / 180));
    let lng = bounds.west;

    while (lng < bounds.east) {
      grid.push({
        center: [lat + latStep / 2, lng + lngStep / 2],
        bounds: [
          [lat, lng],
          [lat + latStep, lng + lngStep],
        ],
      });
      lng += lngStep;
    }
    lat += latStep;
  }
  return grid;
}
```

#### `src/utils/formatters.js`
```javascript
export function formatDistance(meter) {
  if (meter < 1000) return `${Math.round(meter)} m`;
  return `${(meter / 1000).toFixed(1)} km`;
}

export function getScoreInfo(score) {
  if (score >= 75)
    return { label: 'Sangat Potensial', color: '#2ecc71', emoji: '🟢', bg: 'bg-green-100 text-green-800' };
  if (score >= 50)
    return { label: 'Potensial', color: '#f1c40f', emoji: '🟡', bg: 'bg-yellow-100 text-yellow-800' };
  if (score >= 25)
    return { label: 'Cukup', color: '#e67e22', emoji: '🟠', bg: 'bg-orange-100 text-orange-800' };
  return { label: 'Kurang Potensial', color: '#e74c3c', emoji: '🔴', bg: 'bg-red-100 text-red-800' };
}
```

---

### F5 — Kolektor Data Titik Kunjungan (`src/hooks/useVisitStore.js`)

- Mencatat setiap interaksi (`gps_detect`, `search`, `click_marker`, `click_route`) ke `localStorage`.
- Menyediakan fungsi `loadSimulatedData(centerLat, centerLng, count)` untuk membuat 500 titik kunjungan simulasi terklaster saat demo/presentasi.

```javascript
import { useState, useCallback } from 'react';
import { VISITS_STORAGE_KEY } from '../utils/constants';

export function useVisitStore() {
  const [visits, setVisits] = useState(() => {
    try {
      const stored = localStorage.getItem(VISITS_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const recordVisit = useCallback((lat, lng, action) => {
    setVisits((prev) => {
      const updated = [
        ...prev,
        { lat, lng, action, timestamp: new Date().toISOString() },
      ];
      localStorage.setItem(VISITS_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearVisits = useCallback(() => {
    localStorage.removeItem(VISITS_STORAGE_KEY);
    setVisits([]);
  }, []);

  const loadSimulatedData = useCallback((centerLat, centerLng, count = 500) => {
    const clusters = [
      { lat: centerLat + 0.005, lng: centerLng + 0.003, weight: 0.4 },
      { lat: centerLat - 0.008, lng: centerLng - 0.005, weight: 0.3 },
      { lat: centerLat + 0.002, lng: centerLng - 0.010, weight: 0.2 },
      { lat: centerLat - 0.003, lng: centerLng + 0.008, weight: 0.1 },
    ];

    const simulated = [];
    const actions = ['search', 'click_marker', 'click_route'];

    for (let i = 0; i < count; i++) {
      const rand = Math.random();
      let cluster = clusters[0];
      let cumulative = 0;
      for (const c of clusters) {
        cumulative += c.weight;
        if (rand <= cumulative) { cluster = c; break; }
      }

      simulated.push({
        lat: cluster.lat + (Math.random() - 0.5) * 0.008,
        lng: cluster.lng + (Math.random() - 0.5) * 0.008,
        action: actions[Math.floor(Math.random() * 3)],
        timestamp: new Date(Date.now() - Math.random() * 7 * 86400000).toISOString(),
      });
    }

    localStorage.setItem(VISITS_STORAGE_KEY, JSON.stringify(simulated));
    setVisits(simulated);
  }, []);

  return { visits, recordVisit, clearVisits, loadSimulatedData };
}
```

---

### F6 — Heatmap Kepadatan Kompetitor & Minat Konsumen (`src/components/HeatmapLayer.jsx`)

> [!IMPORTANT]
> **Catatan Versi `leaflet.heat`:**
> Pada `leaflet.heat` v1.x (versi terbaru di npm), library mengekspor `HeatLayer` sebagai ES module class (`import { HeatLayer } from 'leaflet.heat'; new HeatLayer(...)`), **bukan** `L.heatLayer(...)` seperti di v0.2.x. Snippet di bawah sudah menggunakan `HeatLayer` agar langsung kompatibel.

```jsx
import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { HeatLayer } from 'leaflet.heat';

export default function HeatmapLayer({ points, options = {} }) {
  const map = useMap();

  useEffect(() => {
    if (!points || points.length === 0) return;

    const defaultOptions = {
      radius: 30,
      blur: 20,
      maxZoom: 17,
      max: 1.0,
    };

    const layer = new HeatLayer(points, { ...defaultOptions, ...options });
    layer.addTo(map);

    return () => {
      map.removeLayer(layer);
    };
  }, [map, points, options]);

  return null;
}
```

- **Heatmap Kompetitor:** Pakai `COMPETITOR_HEAT_GRADIENT` (biru → kuning → merah). Merah menandakan area jenuh kompetitor.
- **Heatmap Minat Konsumen:** Pakai `DEMAND_HEAT_GRADIENT` (ungu → hijau → kuning → putih) dari data `visits`.

---

### F7 — Skor Rekomendasi Lokasi (`src/hooks/useScoring.js` & `ZoneRectangles.jsx`)

**Formula Scoring (Grid 200m × 200m, radius evaluasi 400m):**
$$\text{demand\_score} = \min\left(\frac{n_{\text{visits}}}{50},\ 1.0\right)$$
$$\text{competition\_score} = \max\left(1.0 - \frac{n_{\text{kompetitor}}}{10},\ 0.0\right)$$
$$\text{final\_score} = (0.6 \times \text{demand\_score} + 0.4 \times \text{competition\_score}) \times 100$$

**Kategori Skor:**
- `>= 75`: 🟢 Sangat Potensial (`#2ecc71`)
- `50 - 74.9`: 🟡 Potensial (`#f1c40f`)
- `25 - 49.9`: 🟠 Cukup (`#e67e22`)
- `< 25`: 🔴 Kurang Potensial (`#e74c3c`)

```javascript
import { useCallback } from 'react';
import { haversine } from '../utils/haversine';
import { generateGrid } from '../utils/grid';
import { getScoreInfo } from '../utils/formatters';

function scoreSingleCell(cell, kompetitorData, visitData, radius = 400) {
  const [cLat, cLng] = cell.center;

  let nKompetitor = 0;
  for (const k of kompetitorData) {
    if (haversine(cLat, cLng, k.latitude, k.longitude) <= radius) nKompetitor++;
  }

  let nVisits = 0;
  for (const v of visitData) {
    if (haversine(cLat, cLng, v.lat, v.lng) <= radius) nVisits++;
  }

  const demandScore = Math.min(nVisits / 50, 1.0);
  const competitionScore = Math.max(1.0 - nKompetitor / 10, 0.0);
  const finalScore = (0.6 * demandScore + 0.4 * competitionScore) * 100;
  const rounded = Math.round(finalScore * 10) / 10;

  return {
    center: cell.center,
    bounds: cell.bounds,
    score: rounded,
    nKompetitor,
    nVisits,
    demandScore: Math.round(demandScore * 100) / 100,
    competitionScore: Math.round(competitionScore * 100) / 100,
    ...getScoreInfo(rounded),
  };
}

export function useScoring() {
  const calculateZones = useCallback((mapBounds, kompetitorData, visitData) => {
    const bounds = {
      south: mapBounds.getSouth(),
      north: mapBounds.getNorth(),
      west: mapBounds.getWest(),
      east: mapBounds.getEast(),
    };

    const grid = generateGrid(bounds, 200);

    return grid
      .map((cell) => scoreSingleCell(cell, kompetitorData, visitData))
      .filter((z) => z.nKompetitor > 0 || z.nVisits > 0)
      .sort((a, b) => b.score - a.score);
  }, []);

  return { calculateZones };
}
```

---

### F8 — Halaman & Routing (`App.jsx`, `HomePage.jsx`, `AnalysisPage.jsx`)

1. **`/` (`HomePage.jsx`):**
   - Auto-deteksi GPS saat halaman dibuka + tombol "Lokasi Saya".
   - Dropdown pilih **Radius** (500m – 5km) & **Kategori** (Semua, Restoran, Fast Food, Kafe, Food Court).
   - Tombol "Cari Kuliner" memanggil Overpass API.
   - Sidebar daftar kuliner terdekat (klik item → `map.flyTo()` ke lokasi & buka popup + tombol arah rute ke Google Maps).
   - Lingkaran biru putus-putus (`<Circle>`) sesuai radius + `<MarkerClusterGroup>` untuk pin UMKM.

2. **`/analysis` (`AnalysisPage.jsx`):**
   - Membawa/memuat data kompetitor sekitar (Overpass API) + data kunjungan (`localStorage`).
   - Checkbox toggle 4 layer: Marker Kompetitor, Heatmap Kompetitor, Heatmap Minat Konsumen, Zona Rekomendasi.
   - Tombol **"Hitung Zona"** (pakai `map.getBounds()` untuk generate grid & skor), **"Generate Simulasi"** (500 titik kunjungan), dan **"Reset Data"**.
   - Sidebar **Top 10 Zona Potensial** + **Legenda warna skor**.

---

## Wireframe UI

### Halaman 1: Pencarian Kuliner Terdekat (LBS)
```
┌──────────────────────────────────────────────────────────┐
│  🍜 UMKM Kuliner GPS        [Pencarian] [Analisis]      │
├───────────────┬──────────────────────────────────────────┤
│               │                                          │
│  [📍 Lokasi]  │          PETA react-leaflet              │
│  Akurasi: 5m  │                                          │
│               │      📍 You are here                     │
│  Radius:      │      ╭─────────╮                         │
│  [▼ 1 km   ]  │      │ ◠ radius│                         │
│               │      │ circle  │                         │
│  Kategori:    │      ╰─────────╯                         │
│  [▼ Semua   ] │          ● ● ● (marker cluster)          │
│               │                                          │
│  [🔍 Cari]    │                                          │
│               │                                          │
│  ── Hasil ──  │                                          │
│  1. Bakso ..  │                                          │
│     150m      │                                          │
│  2. NG Bu ..  │                                          │
│     320m      │                                          │
│  3. Kopi ..   │                                          │
│     480m      │                                          │
│               │                                          │
│  Total: 23    │                                          │
└───────────────┴──────────────────────────────────────────┘
```

### Halaman 2: Analisis Lokasi (GEOINT)
```
┌──────────────────────────────────────────────────────────┐
│  🍜 UMKM Kuliner GPS        [Pencarian] [Analisis]      │
├───────────────┬──────────────────────────────────────────┤
│               │                                          │
│  Layers:      │          PETA react-leaflet              │
│  [✅] Marker  │   (Heatmap + Zona overlay)               │
│  [✅] Heat    │                                          │
│       Kompet. │   🟥🟧🟨🟩 Heatmap                      │
│  [✅] Heat    │   ▓▓░░░░  Zona rectangle                 │
│       Minat   │                                          │
│  [✅] Zona    │                                          │
│               │                                          │
│  [📊 Hitung]  │                                          │
│  [🎲 Simulasi]│                                          │
│  [🗑️ Reset]   │                                          │
│               │                                          │
│  ── Top Zona──│                                          │
│  1. Skor 87   │                                          │
│  🟢 Sgt Pot.  │                                          │
│  Komp:2 Mnt:45│                                          │
│  2. Skor 72   │                                          │
│  🟡 Potensial │                                          │
│               │                                          │
│  ── Legenda ──│                                          │
│  🟩 ≥75       │                                          │
│  🟨 50-74     │                                          │
│  🟧 25-49     │                                          │
│  🟥 <25       │                                          │
└───────────────┴──────────────────────────────────────────┘
```

---

## Alur Data (Sequence Diagram)

```mermaid
sequenceDiagram
    participant U as User
    participant R as React App
    participant G as GPS (Browser)
    participant O as Overpass API
    participant L as localStorage

    U->>R: Buka halaman / klik "Lokasi Saya"
    R->>G: navigator.geolocation.getCurrentPosition()
    G-->>R: { latitude, longitude, accuracy }
    R->>L: recordVisit(lat, lng, 'gps_detect')
    R->>O: POST /api/interpreter (Overpass QL query)
    O-->>R: JSON { elements: [...POI data...] }
    R->>R: Parse + hitung jarak (Haversine)
    R->>R: Render markers + sidebar list
    
    U->>R: Klik marker UMKM / tombol Rute
    R->>L: recordVisit(lat, lng, 'click_marker')
    R->>R: Show popup detail

    U->>R: Buka halaman Analisis
    R->>R: Load data kompetitor (Overpass)
    R->>L: getVisits() (data kunjungan)
    R->>R: Generate grid + hitung skor per cell
    R->>R: Render heatmap + zona rectangle
```

---

## Timeline Pengembangan

```mermaid
flowchart LR
    W1["Minggu 1\nVite + React setup\nLeaflet map\nGPS detection"]
    W2["Minggu 2\nOverpass API\nRadius search\nSidebar + markers"]
    W3["Minggu 3\nHeatmap kompetitor\nHeatmap minat\nlocalStorage visits"]
    W4["Minggu 4\nScoring + Zona\nUI/UX polish\nTesting + Demo"]

    W1 --> W2 --> W3 --> W4
```

| Minggu | Tasks | Deliverable |
|---|---|---|
| **1** | `npm create vite`, install deps, setup Tailwind, buat `Layout` + routing + peta dasar, implementasi `useGeolocation` | Peta muncul + GPS terdeteksi |
| **2** | Buat `useOverpass`, `haversine.js`, `SearchSidebar`, `ResultList`, `KulinerMarkers`, radius `Circle` | Pencarian LBS lengkap |
| **3** | Buat `HeatmapLayer`, `useVisitStore`, data simulasi, `AnalysisPage`, `LayerToggles` | Heatmap kompetitor & minat bisa di-toggle |
| **4** | Buat `useScoring`, `ZoneRectangles`, `TopZonesList`, `Legend`, responsive UI, testing | Fitur GEOINT & skor rekomendasi siap demo |

---

## Checklist Verifikasi & Testing

| # | Test Case | Expected |
|---|---|---|
| 1 | `npm run dev` → buka `http://localhost:5173` | Peta Leaflet muncul, navbar ada 2 menu (`Pencarian`, `Analisis`) |
| 2 | Klik "Lokasi Saya" | Marker muncul di posisi GPS user (atau fallback Yogyakarta) |
| 3 | Pilih radius `1 km` → Klik "Cari" | Marker kuliner muncul di peta + daftar di sidebar terurut dari terdekat |
| 4 | Ganti radius `3 km` → Klik "Cari" | Jumlah hasil bertambah |
| 5 | Klik salah satu marker | Popup detail muncul (nama, kategori, jarak, jam buka) + kunjungan tercatat |
| 6 | Navigasi ke `/analysis` | Halaman analisis terbuka |
| 7 | Klik "Simulasi" | 500 titik kunjungan di-generate ke `localStorage` |
| 8 | Toggle "Heatmap Kompetitor" ON | Heatmap biru → merah muncul di area padat |
| 9 | Toggle "Heatmap Minat" ON | Heatmap ungu → kuning muncul |
| 10 | Klik "Hitung Zona" | Rectangle berwarna muncul di peta + Top Zona di sidebar |
| 11 | Klik zona hijau | Popup skor `>= 75`, kompetitor sedikit, minat tinggi |
| 12 | Buka di mobile viewport | Layout responsif (sidebar & peta tetap nyaman dipakai) |
| 13 | `npm run build` | Build production sukses tanpa error |
