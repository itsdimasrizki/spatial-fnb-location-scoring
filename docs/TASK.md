# Sistem Rekomendasi Lokasi Strategis UMKM Kuliner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 100% frontend React + Vite web application integrating Location-Based Services (LBS) and Geospatial Intelligence (GEOINT) to find nearby culinary UMKM via GPS/Overpass API and recommend strategic business locations using spatial density heatmaps and 200m grid scoring.

**Architecture:** Single-page React application built with Vite, TailwindCSS v4, and React-Leaflet with two main views (`/` for LBS radius search and `/analysis` for GEOINT density heatmaps and zone scoring). State and spatial logic are encapsulated in four custom hooks (`useGeolocation`, `useOverpass`, `useVisitStore`, `useScoring`) and pure spatial utility modules (`haversine`, `grid`, `formatters`, `constants`), fetching live POI data from OpenStreetMap Overpass API and persisting consumer visit interactions in `localStorage`.

**Tech Stack:** React 18/19, Vite, TailwindCSS v4 (`@tailwindcss/vite`), `react-router-dom`, `leaflet`, `react-leaflet`, `leaflet.heat`, `react-leaflet-cluster`, `lucide-react`, Vitest + React Testing Library.

**Spec:** `prd-umkm-kuliner-gps.md` & `Final Project Tahap 1 - GPS IF-B (1).pdf`

## Global Constraints

- Application directory: `umkm-kuliner-gps/` inside workspace root.
- 100% frontend architecture with zero backend/database; all POI data comes from `https://overpass-api.de/api/interpreter` (POST) and visit data is stored in browser `localStorage` under key `'umkm_user_visits'`.
- Default map center fallback: `DEFAULT_CENTER = [-7.7956, 110.3695]` (Yogyakarta), `DEFAULT_ZOOM = 14`.
- Radius options: `500`, `1000`, `2000`, `3000`, `5000` meters.
- Kategori options: `'all'`, `'restaurant'`, `'fast_food'`, `'cafe'`, `'food_court'`.
- Geolocation options: `{ enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }`.
- Grid cell size: `200` meters (`200m x 200m`), evaluation radius per cell: `400` meters.
- Scoring formula: `demandScore = Math.min(nVisits / 50, 1.0)`, `competitionScore = Math.max(1.0 - nKompetitor / 10, 0.0)`, `finalScore = (0.6 * demandScore + 0.4 * competitionScore) * 100` rounded to 1 decimal place.
- Score categories: `>= 75` (`Sangat Potensial`, `#2ecc71`, `🟢`), `50 - 74.9` (`Potensial`, `#f1c40f`, `🟡`), `25 - 49.9` (`Cukup`, `#e67e22`, `🟠`), `< 25` (`Kurang Potensial`, `#e74c3c`, `🔴`).

## Review Focus

- **Geolocation permission denied or unsupported browser (`useGeolocation`):** When `navigator.geolocation` is undefined or `getCurrentPosition` fails (permission denied / timeout), `position` must fall back to `{ lat: -7.7956, lng: 110.3695 }`, `loading` must reset to `false`, and `error` must contain the failure message.
- **Overpass `way`/`relation` center coordinates, missing coordinates, and duplicate POIs (`useOverpass`):** When Overpass returns elements with `center: { lat, lon }` instead of top-level `lat`/`lon`, elements lacking coordinates, or duplicate POIs within `< 0.0001` degrees, `fetchKuliner` must extract `center` coordinates, filter invalid entries, and deduplicate nearby coordinates.
- **Corrupted or non-array `localStorage` payload (`useVisitStore`):** When `localStorage.getItem('umkm_user_visits')` holds malformed JSON or a non-array JSON value (e.g. `"{bad"` or `"{}"`), `useVisitStore` must safely initialize `visits` to `[]` without throwing.
- **Degenerate or inverted map bounds (`generateGrid`):** When `bounds.south >= bounds.north`, `bounds.west >= bounds.east`, or `cellSizeMeters <= 0`, `generateGrid` must return `[]` immediately without hanging in an infinite loop.
- **Empty heatmap points and layer cleanup (`HeatmapLayer`):** When `points` is empty (`[]`) or `null`, `HeatmapLayer` must not add a heat layer to the map, and when `points` updates or the component unmounts, the previous heat layer must be removed via `map.removeLayer(layer)`.

---

## File Structure Map

```text
umkm-kuliner-gps/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx                        # App entry point + Leaflet & Tailwind CSS imports
    ├── App.jsx                         # BrowserRouter with / and /analysis routes
    ├── index.css                       # @import "tailwindcss"; + full-height root rules
    ├── test/
    │   └── setup.js                    # Vitest + @testing-library/jest-dom setup
    ├── utils/
    │   ├── constants.js                # Default center/zoom, radius/category options, storage key, gradients
    │   ├── haversine.js                # Great-circle distance in meters
    │   ├── grid.js                     # 200m bounding-box grid generator
    │   ├── formatters.js               # Distance string formatter & score badge classifier
    │   └── __tests__/
    │       ├── constants.test.js
    │       └── spatial.test.js
    ├── hooks/
    │   ├── useGeolocation.js           # HTML5 GPS detection hook with Yogyakarta fallback
    │   ├── useVisitStore.js            # localStorage consumer visit recorder & 500-point simulator
    │   ├── useOverpass.js              # Overpass QL culinary POI fetcher, sorter & deduplicator
    │   ├── useScoring.js               # Grid location feasibility scoring hook
    │   └── __tests__/
    │       ├── useGeolocation.test.js
    │       ├── useVisitStore.test.js
    │       ├── useOverpass.test.js
    │       └── useScoring.test.js
    ├── components/
    │   ├── Layout.jsx                  # Top navigation bar + React Router Outlet
    │   ├── UserMarker.jsx              # User GPS marker + accuracy popup
    │   ├── KulinerMarkers.jsx          # Clustered culinary markers + detail & Google Maps route popup
    │   ├── ResultList.jsx              # Sorted culinary POI sidebar list
    │   ├── SearchSidebar.jsx           # LBS controls (GPS button, radius, category, search) + ResultList
    │   ├── HeatmapLayer.jsx            # React-Leaflet wrapper for leaflet.heat
    │   ├── ZoneRectangles.jsx          # Scored grid rectangle overlays + breakdown popup
    │   ├── TopZonesList.jsx            # Top 10 recommended zones list in sidebar
    │   ├── Legend.jsx                  # Score color legend component
    │   ├── AnalysisSidebar.jsx         # GEOINT layer toggles, action buttons, TopZonesList & Legend
    │   └── __tests__/
    │       ├── SearchSidebar.test.jsx
    │       ├── HeatmapLayer.test.jsx
    │       └── AnalysisSidebar.test.jsx
    └── pages/
        ├── HomePage.jsx                # LBS search page (/ route)
        ├── AnalysisPage.jsx            # GEOINT analysis page (/analysis route)
        └── __tests__/
            └── App.test.jsx
```

---

### Task 1: Project Scaffolding, Dependencies & Constants (`F1`)

**Files:**
- Create: `umkm-kuliner-gps/package.json`
- Create: `umkm-kuliner-gps/vite.config.js`
- Create: `umkm-kuliner-gps/index.html`
- Create: `umkm-kuliner-gps/src/index.css`
- Create: `umkm-kuliner-gps/src/test/setup.js`
- Create: `umkm-kuliner-gps/src/utils/constants.js`
- Test: `umkm-kuliner-gps/src/utils/__tests__/constants.test.js`

**Interfaces:**
- Consumes: none
- Produces:
  - `DEFAULT_CENTER: [number, number]` (`[-7.7956, 110.3695]`)
  - `DEFAULT_ZOOM: number` (`14`)
  - `RADIUS_OPTIONS: Array<{ label: string, value: number }>`
  - `KATEGORI_OPTIONS: Array<{ label: string, value: string }>`
  - `VISITS_STORAGE_KEY: string` (`'umkm_user_visits'`)
  - `COMPETITOR_HEAT_GRADIENT: Record<number, string>`
  - `DEMAND_HEAT_GRADIENT: Record<number, string>`

- [x] **Step 1: Scaffold `umkm-kuliner-gps` project and install dependencies**

Create `umkm-kuliner-gps/package.json` with dependencies (`react`, `react-dom`, `react-router-dom`, `leaflet`, `react-leaflet`, `leaflet.heat`, `react-leaflet-cluster`, `lucide-react`) and devDependencies (`vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`). Configure `umkm-kuliner-gps/vite.config.js` with `react()`, `tailwindcss()`, and `test: { environment: 'jsdom', globals: true, setupFiles: './src/test/setup.js' }`. Create `umkm-kuliner-gps/src/test/setup.js` importing `@testing-library/jest-dom`. Run `npm install --legacy-peer-deps` inside `umkm-kuliner-gps`.

- [x] **Step 2: Write the failing test for application constants**

Create `umkm-kuliner-gps/src/utils/__tests__/constants.test.js`:

```javascript
import { describe, it, expect } from 'vitest';
import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  RADIUS_OPTIONS,
  KATEGORI_OPTIONS,
  VISITS_STORAGE_KEY,
  COMPETITOR_HEAT_GRADIENT,
  DEMAND_HEAT_GRADIENT,
} from '../constants';

describe('constants (F1)', () => {
  it('exports exact default map coordinates, options, storage key, and heat gradients', () => {
    expect(DEFAULT_CENTER).toEqual([-7.7956, 110.3695]);
    expect(DEFAULT_ZOOM).toBe(14);
    expect(RADIUS_OPTIONS.map((r) => r.value)).toEqual([500, 1000, 2000, 3000, 5000]);
    expect(KATEGORI_OPTIONS.map((k) => k.value)).toEqual([
      'all',
      'restaurant',
      'fast_food',
      'cafe',
      'food_court',
    ]);
    expect(VISITS_STORAGE_KEY).toBe('umkm_user_visits');
    expect(COMPETITOR_HEAT_GRADIENT[1.0]).toBe('#a50026');
    expect(DEMAND_HEAT_GRADIENT[1.0]).toBe('#ffffff');
  });
});
```

- [x] **Step 3: Run test to verify it fails**

Run: `npx --prefix umkm-kuliner-gps vitest run src/utils/__tests__/constants.test.js`
Expected: FAIL with module `../constants` not found.

- [x] **Step 4: Implement `umkm-kuliner-gps/src/utils/constants.js`, `index.html`, and `src/index.css`**

Implement `src/utils/constants.js` with the exact constants from PRD section F1. Create `index.html` with title `"UMKM Kuliner GPS — Rekomendasi Lokasi Strategis"` and `<div id="root"></div>`, and `src/index.css` with `@import "tailwindcss";` and `html, body, #root { height: 100%; margin: 0; padding: 0; }`.

- [x] **Step 5: Run test to verify it passes**

Run: `npx --prefix umkm-kuliner-gps vitest run src/utils/__tests__/constants.test.js`
Expected: PASS (1 passed).

- [x] **Step 6: Commit**

```bash
git add umkm-kuliner-gps
git commit -m "chore: scaffold umkm-kuliner-gps with Vite, Tailwind, Vitest, and F1 constants"
```

---

### Task 2: Spatial & Formatting Utilities (`F4`)

**Files:**
- Create: `umkm-kuliner-gps/src/utils/haversine.js`
- Create: `umkm-kuliner-gps/src/utils/grid.js`
- Create: `umkm-kuliner-gps/src/utils/formatters.js`
- Test: `umkm-kuliner-gps/src/utils/__tests__/spatial.test.js`

**Interfaces:**
- Consumes: none
- Produces:
  - `haversine(lat1: number, lon1: number, lat2: number, lon2: number) -> number` (distance in meters)
  - `generateGrid(bounds: { south: number, north: number, west: number, east: number }, cellSizeMeters?: number) -> Array<{ center: [number, number], bounds: [[number, number], [number, number]] }>`
  - `formatDistance(meter: number) -> string`
  - `getScoreInfo(score: number) -> { label: string, color: string, emoji: string, bg: string }`

- [x] **Step 1: Write the failing test for `haversine`, `generateGrid`, `formatDistance`, and `getScoreInfo`**

Create `umkm-kuliner-gps/src/utils/__tests__/spatial.test.js`:

```javascript
import { describe, it, expect } from 'vitest';
import { haversine } from '../haversine';
import { generateGrid } from '../grid';
import { formatDistance, getScoreInfo } from '../formatters';

describe('haversine (F4)', () => {
  it('returns 0 for identical coordinates and accurate meter distance for known points', () => {
    expect(haversine(-7.7956, 110.3695, -7.7956, 110.3695)).toBe(0);
    const dist = haversine(-7.7956, 110.3695, -7.8046, 110.3695);
    expect(dist).toBeGreaterThan(990);
    expect(dist).toBeLessThan(1010);
  });
});

describe('generateGrid (F4)', () => {
  it('generates 200m grid cells with center and bounds within bounding box', () => {
    const cells = generateGrid(
      { south: -7.8000, north: -7.7960, west: 110.3650, east: 110.3690 },
      200
    );
    expect(cells.length).toBeGreaterThan(0);
    expect(cells[0]).toHaveProperty('center');
    expect(cells[0]).toHaveProperty('bounds');
    expect(cells[0].center[0]).toBeGreaterThan(-7.8000);
  });

  it('returns empty array for degenerate bounds or non-positive cellSizeMeters', () => {
    expect(generateGrid({ south: -7.79, north: -7.80, west: 110.36, east: 110.37 }, 200)).toEqual([]);
    expect(generateGrid({ south: -7.80, north: -7.79, west: 110.37, east: 110.36 }, 200)).toEqual([]);
    expect(generateGrid({ south: -7.80, north: -7.79, west: 110.36, east: 110.37 }, 0)).toEqual([]);
  });
});

describe('formatters (F4)', () => {
  it('formats distances under 1000m in meters and >= 1000m in kilometers', () => {
    expect(formatDistance(149.6)).toBe('150 m');
    expect(formatDistance(1000)).toBe('1.0 km');
    expect(formatDistance(2450)).toBe('2.5 km');
  });

  it('classifies score thresholds into 4 exact categories', () => {
    expect(getScoreInfo(75)).toEqual({
      label: 'Sangat Potensial',
      color: '#2ecc71',
      emoji: '🟢',
      bg: 'bg-green-100 text-green-800',
    });
    expect(getScoreInfo(50).label).toBe('Potensial');
    expect(getScoreInfo(25).label).toBe('Cukup');
    expect(getScoreInfo(24.9).label).toBe('Kurang Potensial');
  });
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx --prefix umkm-kuliner-gps vitest run src/utils/__tests__/spatial.test.js`
Expected: FAIL with module import error.

- [x] **Step 3: Implement `haversine.js`, `grid.js`, and `formatters.js`**

- In `umkm-kuliner-gps/src/utils/haversine.js`: implement `haversine(lat1, lon1, lat2, lon2)` using Earth radius `R = 6371000`.
- In `umkm-kuliner-gps/src/utils/grid.js`: implement `generateGrid(bounds, cellSizeMeters = 200)` with a guard returning `[]` if `!bounds || cellSizeMeters <= 0 || bounds.south >= bounds.north || bounds.west >= bounds.east`, using `latStep = cellSizeMeters / 111320` and `lngStep = cellSizeMeters / (111320 * Math.cos((lat * Math.PI) / 180))`.
- In `umkm-kuliner-gps/src/utils/formatters.js`: implement `formatDistance(meter)` and `getScoreInfo(score)` matching PRD section F4.

- [x] **Step 4: Run test to verify it passes**

Run: `npx --prefix umkm-kuliner-gps vitest run src/utils/__tests__/spatial.test.js`
Expected: PASS (5 passed).

- [x] **Step 5: Commit**

```bash
git add umkm-kuliner-gps/src/utils
git commit -m "feat: add haversine, grid generator, and score/distance formatters (F4)"
```

---

### Task 3: GPS Geolocation Hook (`F2`)

**Files:**
- Create: `umkm-kuliner-gps/src/hooks/useGeolocation.js`
- Test: `umkm-kuliner-gps/src/hooks/__tests__/useGeolocation.test.js`

**Interfaces:**
- Consumes: `DEFAULT_CENTER` from `src/utils/constants.js`
- Produces:
  - `useGeolocation() -> { position: { lat: number, lng: number } | null, accuracy: number | null, loading: boolean, error: string | null, detectLocation: () => void }`

- [x] **Step 1: Write the failing test for `useGeolocation`**

Create `umkm-kuliner-gps/src/hooks/__tests__/useGeolocation.test.js`:

```javascript
import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGeolocation } from '../useGeolocation';
import { DEFAULT_CENTER } from '../../utils/constants';

describe('useGeolocation (F2)', () => {
  const originalGeolocation = navigator.geolocation;

  afterEach(() => {
    Object.defineProperty(navigator, 'geolocation', {
      value: originalGeolocation,
      configurable: true,
    });
  });

  it('updates position and rounded accuracy when GPS succeeds', () => {
    const getCurrentPosition = vi.fn((success) =>
      success({ coords: { latitude: -7.78, longitude: 110.37, accuracy: 12.6 } })
    );
    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition },
      configurable: true,
    });

    const { result } = renderHook(() => useGeolocation());
    act(() => {
      result.current.detectLocation();
    });

    expect(result.current.position).toEqual({ lat: -7.78, lng: 110.37 });
    expect(result.current.accuracy).toBe(13);
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('falls back to DEFAULT_CENTER when permission is denied or geolocation is unsupported', () => {
    const getCurrentPosition = vi.fn((_, error) =>
      error({ message: 'User denied Geolocation' })
    );
    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition },
      configurable: true,
    });

    const { result } = renderHook(() => useGeolocation());
    act(() => {
      result.current.detectLocation();
    });

    expect(result.current.position).toEqual({
      lat: DEFAULT_CENTER[0],
      lng: DEFAULT_CENTER[1],
    });
    expect(result.current.error).toBe('User denied Geolocation');
    expect(result.current.loading).toBe(false);

    Object.defineProperty(navigator, 'geolocation', {
      value: undefined,
      configurable: true,
    });
    act(() => {
      result.current.detectLocation();
    });
    expect(result.current.error).toBe('GPS tidak didukung browser ini');
    expect(result.current.position).toEqual({
      lat: DEFAULT_CENTER[0],
      lng: DEFAULT_CENTER[1],
    });
  });
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx --prefix umkm-kuliner-gps vitest run src/hooks/__tests__/useGeolocation.test.js`
Expected: FAIL with module `../useGeolocation` not found.

- [x] **Step 3: Implement `useGeolocation` in `umkm-kuliner-gps/src/hooks/useGeolocation.js`**

Implement `useGeolocation()` using `navigator.geolocation.getCurrentPosition` with options `{ enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }` and fallback `{ lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] }` per PRD section F2.

- [x] **Step 4: Run test to verify it passes**

Run: `npx --prefix umkm-kuliner-gps vitest run src/hooks/__tests__/useGeolocation.test.js`
Expected: PASS (2 passed).

- [x] **Step 5: Commit**

```bash
git add umkm-kuliner-gps/src/hooks/useGeolocation.js umkm-kuliner-gps/src/hooks/__tests__/useGeolocation.test.js
git commit -m "feat: implement useGeolocation hook with Yogyakarta fallback (F2)"
```

---

### Task 4: User Visit Collector & Simulation Store (`F5`)

**Files:**
- Create: `umkm-kuliner-gps/src/hooks/useVisitStore.js`
- Test: `umkm-kuliner-gps/src/hooks/__tests__/useVisitStore.test.js`

**Interfaces:**
- Consumes: `VISITS_STORAGE_KEY` from `src/utils/constants.js`
- Produces:
  - `useVisitStore() -> { visits: Array<{ lat: number, lng: number, action: string, timestamp: string }>, recordVisit: (lat: number, lng: number, action: string) => void, clearVisits: () => void, loadSimulatedData: (centerLat: number, centerLng: number, count?: number) => void }`

- [x] **Step 1: Write the failing test for `useVisitStore`**

Create `umkm-kuliner-gps/src/hooks/__tests__/useVisitStore.test.js`:

```javascript
import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useVisitStore } from '../useVisitStore';
import { VISITS_STORAGE_KEY } from '../../utils/constants';

describe('useVisitStore (F5)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('records visits, persists to localStorage, generates 500 simulated points, and clears visits', () => {
    const { result } = renderHook(() => useVisitStore());
    expect(result.current.visits).toEqual([]);

    act(() => {
      result.current.recordVisit(-7.7956, 110.3695, 'gps_detect');
    });
    expect(result.current.visits).toHaveLength(1);
    expect(result.current.visits[0]).toMatchObject({
      lat: -7.7956,
      lng: 110.3695,
      action: 'gps_detect',
    });
    expect(JSON.parse(localStorage.getItem(VISITS_STORAGE_KEY))).toHaveLength(1);

    act(() => {
      result.current.loadSimulatedData(-7.7956, 110.3695, 500);
    });
    expect(result.current.visits).toHaveLength(500);

    act(() => {
      result.current.clearVisits();
    });
    expect(result.current.visits).toEqual([]);
    expect(localStorage.getItem(VISITS_STORAGE_KEY)).toBeNull();
  });

  it('recovers safely to empty array when localStorage contains corrupted JSON or non-array data', () => {
    localStorage.setItem(VISITS_STORAGE_KEY, '{corrupted_json');
    const { result: r1 } = renderHook(() => useVisitStore());
    expect(r1.current.visits).toEqual([]);

    localStorage.setItem(VISITS_STORAGE_KEY, JSON.stringify({ not: 'an array' }));
    const { result: r2 } = renderHook(() => useVisitStore());
    expect(r2.current.visits).toEqual([]);
  });
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx --prefix umkm-kuliner-gps vitest run src/hooks/__tests__/useVisitStore.test.js`
Expected: FAIL with module `../useVisitStore` not found.

- [x] **Step 3: Implement `useVisitStore` in `umkm-kuliner-gps/src/hooks/useVisitStore.js`**

Implement `useVisitStore()` per PRD section F5, ensuring the initial state parser checks `Array.isArray(parsed)` and falls back to `[]` if `JSON.parse` throws or returns a non-array.

- [x] **Step 4: Run test to verify it passes**

Run: `npx --prefix umkm-kuliner-gps vitest run src/hooks/__tests__/useVisitStore.test.js`
Expected: PASS (2 passed).

- [x] **Step 5: Commit**

```bash
git add umkm-kuliner-gps/src/hooks/useVisitStore.js umkm-kuliner-gps/src/hooks/__tests__/useVisitStore.test.js
git commit -m "feat: implement useVisitStore hook for visit persistence and 500-point simulation (F5)"
```

---

### Task 5: Overpass API Culinary Fetcher Hook (`F3`)

**Files:**
- Create: `umkm-kuliner-gps/src/hooks/useOverpass.js`
- Test: `umkm-kuliner-gps/src/hooks/__tests__/useOverpass.test.js`

**Interfaces:**
- Consumes: `haversine` from `src/utils/haversine.js`
- Produces:
  - `useOverpass() -> { data: Array<{ id: number, type: string, nama: string, kategori: string, cuisine: string, latitude: number, longitude: number, alamat: string, jamBuka: string, phone: string, jarak: number }>, loading: boolean, error: string | null, fetchKuliner: (lat: number, lng: number, radius?: number, kategori?: string) => Promise<Array<object>> }`

- [x] **Step 1: Write the failing test for `useOverpass`**

Create `umkm-kuliner-gps/src/hooks/__tests__/useOverpass.test.js`:

```javascript
import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useOverpass } from '../useOverpass';

describe('useOverpass (F3)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches Overpass POIs, supports way/relation center coords, filters invalid coords, deduplicates within 0.0001 deg, and sorts by distance', async () => {
    const mockElements = [
      {
        id: 1,
        type: 'way',
        center: { lat: -7.8000, lon: 110.3695 },
        tags: { name: 'Resto Jauh', amenity: 'restaurant', cuisine: 'javanese' },
      },
      {
        id: 2,
        type: 'node',
        lat: -7.7960,
        lon: 110.3695,
        tags: { name: 'Warung Dekat', amenity: 'fast_food' },
      },
      {
        id: 3,
        type: 'node',
        lat: -7.79605,
        lon: 110.36952,
        tags: { name: 'Duplikat Warung Dekat', amenity: 'fast_food' },
      },
      {
        id: 4,
        type: 'node',
        tags: { name: 'Tanpa Koordinat' },
      },
    ];

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ elements: mockElements }),
    });

    const { result } = renderHook(() => useOverpass());
    let returned;
    await act(async () => {
      returned = await result.current.fetchKuliner(-7.7956, 110.3695, 1000, 'all');
    });

    expect(returned).toHaveLength(2);
    expect(returned[0].nama).toBe('Warung Dekat');
    expect(returned[1].nama).toBe('Resto Jauh');
    expect(returned[0].jarak).toBeLessThan(returned[1].jarak);
    expect(result.current.data).toHaveLength(2);
    expect(result.current.error).toBeNull();
  });

  it('handles non-OK HTTP responses gracefully by setting error and returning empty array', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 504,
    });

    const { result } = renderHook(() => useOverpass());
    let returned;
    await act(async () => {
      returned = await result.current.fetchKuliner(-7.7956, 110.3695, 1000, 'cafe');
    });

    expect(returned).toEqual([]);
    expect(result.current.error).toContain('HTTP 504');
    expect(result.current.loading).toBe(false);
  });
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx --prefix umkm-kuliner-gps vitest run src/hooks/__tests__/useOverpass.test.js`
Expected: FAIL with module `../useOverpass` not found.

- [x] **Step 3: Implement `useOverpass` in `umkm-kuliner-gps/src/hooks/useOverpass.js`**

Implement `useOverpass()` per PRD section F3 (`POST https://overpass-api.de/api/interpreter`, extracting `el.lat ?? el.center?.lat` and `el.lon ?? el.center?.lon`, computing `jarak` via `haversine`, sorting ascending by `jarak`, and deduplicating points where `Math.abs(t.latitude - item.latitude) < 0.0001 && Math.abs(t.longitude - item.longitude) < 0.0001`). Guard `(json.elements || [])` so missing `elements` never throws.

- [x] **Step 4: Run test to verify it passes**

Run: `npx --prefix umkm-kuliner-gps vitest run src/hooks/__tests__/useOverpass.test.js`
Expected: PASS (2 passed).

- [x] **Step 5: Commit**

```bash
git add umkm-kuliner-gps/src/hooks/useOverpass.js umkm-kuliner-gps/src/hooks/__tests__/useOverpass.test.js
git commit -m "feat: implement useOverpass hook with Haversine sort and coordinate deduplication (F3)"
```

---

### Task 6: Grid Scoring Engine (`F7`)

**Files:**
- Create: `umkm-kuliner-gps/src/hooks/useScoring.js`
- Test: `umkm-kuliner-gps/src/hooks/__tests__/useScoring.test.js`

**Interfaces:**
- Consumes: `haversine` from `src/utils/haversine.js`, `generateGrid` from `src/utils/grid.js`, `getScoreInfo` from `src/utils/formatters.js`
- Produces:
  - `scoreSingleCell(cell: { center: [number, number], bounds: [[number, number], [number, number]] }, kompetitorData: Array<{ latitude: number, longitude: number }>, visitData: Array<{ lat: number, lng: number }>, radius?: number) -> { center: [number, number], bounds: [[number, number], [number, number]], score: number, nKompetitor: number, nVisits: number, demandScore: number, competitionScore: number, label: string, color: string, emoji: string, bg: string }`
  - `useScoring() -> { calculateZones: (mapBounds: object, kompetitorData: Array<object>, visitData: Array<object>) => Array<object> }`

- [x] **Step 1: Write the failing test for `scoreSingleCell` and `useScoring`**

Create `umkm-kuliner-gps/src/hooks/__tests__/useScoring.test.js`:

```javascript
import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { scoreSingleCell, useScoring } from '../useScoring';

describe('useScoring & scoreSingleCell (F7)', () => {
  it('computes exact demandScore, competitionScore, and finalScore (60/40 weighting)', () => {
    const cell = {
      center: [-7.7956, 110.3695],
      bounds: [
        [-7.7965, 110.3685],
        [-7.7947, 110.3705],
      ],
    };
    const competitors = [
      { latitude: -7.7956, longitude: 110.3695 },
      { latitude: -7.7957, longitude: 110.3696 },
    ]; // nKompetitor = 2 -> competitionScore = 0.8
    const visits = Array.from({ length: 25 }, () => ({
      lat: -7.7956,
      lng: 110.3695,
    })); // nVisits = 25 -> demandScore = 0.5

    // finalScore = (0.6 * 0.5 + 0.4 * 0.8) * 100 = (0.3 + 0.32) * 100 = 62.0
    const scored = scoreSingleCell(cell, competitors, visits, 400);
    expect(scored.nKompetitor).toBe(2);
    expect(scored.nVisits).toBe(25);
    expect(scored.demandScore).toBe(0.5);
    expect(scored.competitionScore).toBe(0.8);
    expect(scored.score).toBe(62);
    expect(scored.label).toBe('Potensial');
  });

  it('filters out empty cells (0 competitors and 0 visits) and sorts zones descending by score', () => {
    const mockMapBounds = {
      getSouth: () => -7.8000,
      getNorth: () => -7.7940,
      getWest: () => 110.3650,
      getEast: () => 110.3720,
    };
    const competitors = [{ latitude: -7.7995, longitude: 110.3655 }];
    const visits = Array.from({ length: 50 }, () => ({
      lat: -7.7945,
      lng: 110.3715,
    }));

    const { result } = renderHook(() => useScoring());
    const zones = result.current.calculateZones(mockMapBounds, competitors, visits);

    expect(zones.length).toBeGreaterThan(0);
    expect(zones.every((z) => z.nKompetitor > 0 || z.nVisits > 0)).toBe(true);
    for (let i = 1; i < zones.length; i++) {
      expect(zones[i - 1].score).toBeGreaterThanOrEqual(zones[i].score);
    }
  });
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx --prefix umkm-kuliner-gps vitest run src/hooks/__tests__/useScoring.test.js`
Expected: FAIL with module `../useScoring` not found.

- [x] **Step 3: Implement `scoreSingleCell` and `useScoring` in `umkm-kuliner-gps/src/hooks/useScoring.js`**

Implement and export both `scoreSingleCell` and `useScoring` per PRD section F7. Support both Leaflet `LatLngBounds` methods (`mapBounds.getSouth()`) and plain `{ south, north, west, east }` objects.

- [x] **Step 4: Run test to verify it passes**

Run: `npx --prefix umkm-kuliner-gps vitest run src/hooks/__tests__/useScoring.test.js`
Expected: PASS (2 passed).

- [x] **Step 5: Commit**

```bash
git add umkm-kuliner-gps/src/hooks/useScoring.js umkm-kuliner-gps/src/hooks/__tests__/useScoring.test.js
git commit -m "feat: implement grid scoring algorithm in useScoring hook (F7)"
```

---

### Task 7: LBS Map & Search Sidebar Components (`F8` - LBS Side)

**Files:**
- Create: `umkm-kuliner-gps/src/components/UserMarker.jsx`
- Create: `umkm-kuliner-gps/src/components/KulinerMarkers.jsx`
- Create: `umkm-kuliner-gps/src/components/ResultList.jsx`
- Create: `umkm-kuliner-gps/src/components/SearchSidebar.jsx`
- Test: `umkm-kuliner-gps/src/components/__tests__/SearchSidebar.test.jsx`

**Interfaces:**
- Consumes: `RADIUS_OPTIONS`, `KATEGORI_OPTIONS` from `src/utils/constants.js`; `formatDistance` from `src/utils/formatters.js`
- Produces:
  - `UserMarker({ position: { lat: number, lng: number } | null, accuracy: number | null })`
  - `KulinerMarkers({ items: Array<object>, onSelectMarker?: (item: object) => void, onClickRoute?: (item: object) => void })`
  - `ResultList({ items: Array<object>, loading: boolean, selectedId?: number | null, onSelectItem: (item: object) => void, onClickRoute?: (item: object) => void })`
  - `SearchSidebar({ position: object | null, accuracy: number | null, geoLoading: boolean, geoError: string | null, radius: number, onRadiusChange: (r: number) => void, kategori: string, onKategoriChange: (k: string) => void, onDetectLocation: () => void, onSearch: () => void, results: Array<object>, searchLoading: boolean, searchError: string | null, selectedId?: number | null, onSelectItem: (item: object) => void, onClickRoute?: (item: object) => void })`

- [x] **Step 1: Write the failing test for `SearchSidebar` and `ResultList`**

Create `umkm-kuliner-gps/src/components/__tests__/SearchSidebar.test.jsx`:

```jsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SearchSidebar from '../SearchSidebar';

describe('SearchSidebar & ResultList (F8 - LBS)', () => {
  const sampleResults = [
    {
      id: 101,
      nama: 'Bakso Pak Kumis',
      kategori: 'restaurant',
      cuisine: 'bakso',
      latitude: -7.796,
      longitude: 110.369,
      alamat: 'Jl. Malioboro',
      jamBuka: '09:00-21:00',
      jarak: 150,
    },
    {
      id: 102,
      nama: 'Kopi Senja',
      kategori: 'cafe',
      cuisine: 'coffee',
      latitude: -7.798,
      longitude: 110.371,
      alamat: 'Jl. Prawirotaman',
      jamBuka: '08:00-23:00',
      jarak: 1200,
    },
  ];

  it('renders GPS accuracy, triggers radius/category/search callbacks, and displays formatted results', () => {
    const onDetectLocation = vi.fn();
    const onRadiusChange = vi.fn();
    const onKategoriChange = vi.fn();
    const onSearch = vi.fn();
    const onSelectItem = vi.fn();

    render(
      <SearchSidebar
        position={{ lat: -7.7956, lng: 110.3695 }}
        accuracy={12}
        geoLoading={false}
        geoError={null}
        radius={1000}
        onRadiusChange={onRadiusChange}
        kategori="all"
        onKategoriChange={onKategoriChange}
        onDetectLocation={onDetectLocation}
        onSearch={onSearch}
        results={sampleResults}
        searchLoading={false}
        searchError={null}
        selectedId={null}
        onSelectItem={onSelectItem}
      />
    );

    expect(screen.getByText(/12\s*m/i)).toBeInTheDocument();
    expect(screen.getByText('Bakso Pak Kumis')).toBeInTheDocument();
    expect(screen.getByText('150 m')).toBeInTheDocument();
    expect(screen.getByText('Kopi Senja')).toBeInTheDocument();
    expect(screen.getByText('1.2 km')).toBeInTheDocument();
    expect(screen.getByText(/Total:\s*2/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Lokasi Saya/i }));
    expect(onDetectLocation).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Cari/i }));
    expect(onSearch).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText('Bakso Pak Kumis'));
    expect(onSelectItem).toHaveBeenCalledWith(sampleResults[0]);
  });
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx --prefix umkm-kuliner-gps vitest run src/components/__tests__/SearchSidebar.test.jsx`
Expected: FAIL with module `../SearchSidebar` not found.

- [x] **Step 3: Implement `UserMarker.jsx`, `KulinerMarkers.jsx`, `ResultList.jsx`, and `SearchSidebar.jsx`**

- In `UserMarker.jsx`: render a React-Leaflet `<Marker>` with a custom blue `L.divIcon` at `[position.lat, position.lng]` and `<Popup>` showing user coordinates and `Akurasi: ±${accuracy} m`. Return `null` when `!position`.
- In `KulinerMarkers.jsx`: wrap markers in `<MarkerClusterGroup chunkedLoading>` from `react-leaflet-cluster` with an orange/red `L.divIcon` pin, rendering each item's `<Marker>` and `<Popup>` with `nama`, `kategori`, `cuisine`, `formatDistance(item.jarak)`, `alamat`, `jamBuka`, and a `"Rute Google Maps"` link (`https://www.google.com/maps/dir/?api=1&destination=${item.latitude},${item.longitude}`) that invokes `onClickRoute?.(item)`. Attach `eventHandlers={{ click: () => onSelectMarker?.(item) }}`.
- In `ResultList.jsx`: render the ordered list of culinary POIs with index badge, `item.nama`, `item.kategori`, `formatDistance(item.jarak)`, and click handler calling `onSelectItem(item)`.
- In `SearchSidebar.jsx`: render the `"Lokasi Saya"` button, GPS accuracy/error badge, radius `<select>` (`RADIUS_OPTIONS`), kategori `<select>` (`KATEGORI_OPTIONS`), `"Cari Kuliner"` button, `<ResultList />`, and footer `Total: ${results.length} UMKM ditemukan`.

- [x] **Step 4: Run test to verify it passes**

Run: `npx --prefix umkm-kuliner-gps vitest run src/components/__tests__/SearchSidebar.test.jsx`
Expected: PASS (1 passed).

- [x] **Step 5: Commit**

```bash
git add umkm-kuliner-gps/src/components/UserMarker.jsx umkm-kuliner-gps/src/components/KulinerMarkers.jsx umkm-kuliner-gps/src/components/ResultList.jsx umkm-kuliner-gps/src/components/SearchSidebar.jsx umkm-kuliner-gps/src/components/__tests__/SearchSidebar.test.jsx
git commit -m "feat: add LBS map markers, ResultList, and SearchSidebar components (F8)"
```

---

### Task 8: GEOINT Map Layers & Analysis Sidebar (`F6`, `F7`, `F8` - GEOINT Side)

**Files:**
- Create: `umkm-kuliner-gps/src/components/HeatmapLayer.jsx`
- Create: `umkm-kuliner-gps/src/components/ZoneRectangles.jsx`
- Create: `umkm-kuliner-gps/src/components/TopZonesList.jsx`
- Create: `umkm-kuliner-gps/src/components/Legend.jsx`
- Create: `umkm-kuliner-gps/src/components/AnalysisSidebar.jsx`
- Test: `umkm-kuliner-gps/src/components/__tests__/HeatmapLayer.test.jsx`
- Test: `umkm-kuliner-gps/src/components/__tests__/AnalysisSidebar.test.jsx`

**Interfaces:**
- Consumes: `getScoreInfo` from `src/utils/formatters.js`
- Produces:
  - `HeatmapLayer({ points: Array<[number, number, number?]>, options?: object })`
  - `ZoneRectangles({ zones: Array<object> })`
  - `TopZonesList({ zones: Array<object>, onSelectZone?: (zone: object) => void })`
  - `Legend()`
  - `AnalysisSidebar({ layers: { showMarkers: boolean, showCompetitorHeat: boolean, showDemandHeat: boolean, showZones: boolean }, onToggleLayer: (key: string) => void, onCalculateZones: () => void, onSimulate: () => void, onReset: () => void, zones: Array<object>, competitorCount: number, visitCount: number, loading?: boolean, onSelectZone?: (zone: object) => void })`

- [x] **Step 1: Write failing tests for `HeatmapLayer` and `AnalysisSidebar`**

Create `umkm-kuliner-gps/src/components/__tests__/HeatmapLayer.test.jsx`:

```jsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import HeatmapLayer from '../HeatmapLayer';

const mockRemoveLayer = vi.fn();
const mockAddTo = vi.fn();
const mockMap = { removeLayer: mockRemoveLayer };

vi.mock('react-leaflet', () => ({
  useMap: () => mockMap,
}));

vi.mock('leaflet.heat', () => {
  class MockHeatLayer {
    constructor(points, options) {
      this.points = points;
      this.options = options;
    }
    addTo(map) {
      mockAddTo(map, this.points, this.options);
      return this;
    }
  }
  return { HeatLayer: MockHeatLayer, default: MockHeatLayer };
});

describe('HeatmapLayer (F6)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not add heat layer when points array is empty and removes layer on unmount', () => {
    const { rerender, unmount } = render(<HeatmapLayer points={[]} />);
    expect(mockAddTo).not.toHaveBeenCalled();

    const pts = [
      [-7.7956, 110.3695, 1.0],
      [-7.7960, 110.3700, 0.8],
    ];
    rerender(<HeatmapLayer points={pts} options={{ radius: 25 }} />);
    expect(mockAddTo).toHaveBeenCalledTimes(1);

    unmount();
    expect(mockRemoveLayer).toHaveBeenCalledTimes(1);
  });
});
```

And create `umkm-kuliner-gps/src/components/__tests__/AnalysisSidebar.test.jsx`:

```jsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AnalysisSidebar from '../AnalysisSidebar';

describe('AnalysisSidebar, TopZonesList, and Legend (F7/F8)', () => {
  const sampleZones = [
    {
      center: [-7.7956, 110.3695],
      bounds: [
        [-7.7965, 110.3685],
        [-7.7947, 110.3705],
      ],
      score: 87.5,
      nKompetitor: 1,
      nVisits: 45,
      demandScore: 0.9,
      competitionScore: 0.9,
      label: 'Sangat Potensial',
      color: '#2ecc71',
      emoji: '🟢',
      bg: 'bg-green-100 text-green-800',
    },
  ];

  it('renders 4 layer checkboxes, action buttons, top zones, and legend, and fires callbacks', () => {
    const onToggleLayer = vi.fn();
    const onCalculateZones = vi.fn();
    const onSimulate = vi.fn();
    const onReset = vi.fn();
    const onSelectZone = vi.fn();

    render(
      <AnalysisSidebar
        layers={{
          showMarkers: true,
          showCompetitorHeat: true,
          showDemandHeat: false,
          showZones: true,
        }}
        onToggleLayer={onToggleLayer}
        onCalculateZones={onCalculateZones}
        onSimulate={onSimulate}
        onReset={onReset}
        zones={sampleZones}
        competitorCount={24}
        visitCount={500}
        onSelectZone={onSelectZone}
      />
    );

    expect(screen.getByText(/87\.5/)).toBeInTheDocument();
    expect(screen.getAllByText(/Sangat Potensial/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Hitung Zona/i }));
    expect(onCalculateZones).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Simulasi/i }));
    expect(onSimulate).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Reset/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
```

- [x] **Step 2: Run tests to verify they fail**

Run: `npx --prefix umkm-kuliner-gps vitest run src/components/__tests__/HeatmapLayer.test.jsx src/components/__tests__/AnalysisSidebar.test.jsx`
Expected: FAIL with module import errors.

- [x] **Step 3: Implement `HeatmapLayer.jsx`, `ZoneRectangles.jsx`, `TopZonesList.jsx`, `Legend.jsx`, and `AnalysisSidebar.jsx`**

- In `HeatmapLayer.jsx`: use `useMap()` from `react-leaflet` and support both `leaflet.heat` v1.x named `HeatLayer` class and `L.heatLayer` factory (`const layer = LeafletHeat.HeatLayer ? new LeafletHeat.HeatLayer(points, mergedOptions) : L.heatLayer(points, mergedOptions)`). Skip if `!points || points.length === 0`, and return cleanup `() => map.removeLayer(layer)`.
- In `ZoneRectangles.jsx`: render React-Leaflet `<Rectangle>` for each zone in `zones` with `bounds={zone.bounds}` and `pathOptions={{ color: zone.color, fillColor: zone.color, fillOpacity: 0.35, weight: 1.5 }}` plus `<Popup>` showing score, category label, `nKompetitor`, `nVisits`, `demandScore`, and `competitionScore`.
- In `TopZonesList.jsx`: display top 10 zones (`zones.slice(0, 10)`) with rank, `zone.score`, `zone.emoji`, `zone.label`, `Komp: ${zone.nKompetitor}`, `Minat: ${zone.nVisits}`, calling `onSelectZone?.(zone)` on click.
- In `Legend.jsx`: display the 4 score categories (`>= 75` Sangat Potensial `#2ecc71`, `50 - 74.9` Potensial `#f1c40f`, `25 - 49.9` Cukup `#e67e22`, `< 25` Kurang Potensial `#e74c3c`).
- In `AnalysisSidebar.jsx`: render the 4 layer checkboxes (`showMarkers`, `showCompetitorHeat`, `showDemandHeat`, `showZones`), `"Hitung Zona"`, `"Generate Simulasi"`, and `"Reset Data"` buttons, data counters, `<TopZonesList />`, and `<Legend />`.

- [x] **Step 4: Run tests to verify they pass**

Run: `npx --prefix umkm-kuliner-gps vitest run src/components/__tests__/HeatmapLayer.test.jsx src/components/__tests__/AnalysisSidebar.test.jsx`
Expected: PASS (2 passed).

- [x] **Step 5: Commit**

```bash
git add umkm-kuliner-gps/src/components/HeatmapLayer.jsx umkm-kuliner-gps/src/components/ZoneRectangles.jsx umkm-kuliner-gps/src/components/TopZonesList.jsx umkm-kuliner-gps/src/components/Legend.jsx umkm-kuliner-gps/src/components/AnalysisSidebar.jsx umkm-kuliner-gps/src/components/__tests__/HeatmapLayer.test.jsx umkm-kuliner-gps/src/components/__tests__/AnalysisSidebar.test.jsx
git commit -m "feat: add HeatmapLayer, ZoneRectangles, TopZonesList, Legend, and AnalysisSidebar (F6/F7/F8)"
```

---

### Task 9: Application Layout, Pages (`HomePage`, `AnalysisPage`), Routing & Build Verification (`F8`)

**Files:**
- Create: `umkm-kuliner-gps/src/components/Layout.jsx`
- Create: `umkm-kuliner-gps/src/pages/HomePage.jsx`
- Create: `umkm-kuliner-gps/src/pages/AnalysisPage.jsx`
- Create: `umkm-kuliner-gps/src/App.jsx`
- Create: `umkm-kuliner-gps/src/main.jsx`
- Test: `umkm-kuliner-gps/src/pages/__tests__/App.test.jsx`

**Interfaces:**
- Consumes: All hooks (`useGeolocation`, `useOverpass`, `useVisitStore`, `useScoring`), components (`SearchSidebar`, `AnalysisSidebar`, `UserMarker`, `KulinerMarkers`, `HeatmapLayer`, `ZoneRectangles`), and constants (`DEFAULT_CENTER`, `DEFAULT_ZOOM`, `COMPETITOR_HEAT_GRADIENT`, `DEMAND_HEAT_GRADIENT`)
- Produces:
  - `Layout()` with navbar links `/` ("Pencarian") and `/analysis` ("Analisis")
  - `HomePage()` (LBS search page at `/`)
  - `AnalysisPage()` (GEOINT analysis page at `/analysis`)
  - `App()` and `main.jsx` entry point

- [x] **Step 1: Write the failing integration test for `App` navigation and pages**

Create `umkm-kuliner-gps/src/pages/__tests__/App.test.jsx`:

```jsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../App';

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }) => <div data-testid="leaflet-map">{children}</div>,
  TileLayer: () => <div data-testid="tile-layer" />,
  Circle: () => <div data-testid="radius-circle" />,
  Marker: ({ children }) => <div data-testid="marker">{children}</div>,
  Popup: ({ children }) => <div>{children}</div>,
  Rectangle: ({ children }) => <div data-testid="zone-rect">{children}</div>,
  useMap: () => ({
    flyTo: vi.fn(),
    getBounds: () => ({
      getSouth: () => -7.805,
      getNorth: () => -7.785,
      getWest: () => 110.360,
      getEast: () => 110.380,
    }),
    removeLayer: vi.fn(),
  }),
}));

vi.mock('react-leaflet-cluster', () => ({
  default: ({ children }) => <div data-testid="marker-cluster">{children}</div>,
}));

describe('App End-to-End Routing & Pages (F8)', () => {
  beforeEach(() => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ elements: [] }),
    });
  });

  it('renders navbar, HomePage by default, and navigates to AnalysisPage', () => {
    render(<App />);
    expect(screen.getByText(/UMKM Kuliner GPS/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Lokasi Saya/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Analisis/i }));
    expect(screen.getByRole('button', { name: /Hitung Zona/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Simulasi/i })).toBeInTheDocument();
  });
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx --prefix umkm-kuliner-gps vitest run src/pages/__tests__/App.test.jsx`
Expected: FAIL with module `../../App` not found.

- [x] **Step 3: Implement `Layout.jsx`, `HomePage.jsx`, `AnalysisPage.jsx`, `App.jsx`, and `main.jsx`**

- In `Layout.jsx`: render a responsive header with brand title `"🍜 UMKM Kuliner GPS"`, `<NavLink to="/">Pencarian</NavLink>`, `<NavLink to="/analysis">Analisis</NavLink>`, and `<main className="flex-1 overflow-hidden"><Outlet /></main>`.
- In `HomePage.jsx`: connect `useGeolocation`, `useOverpass`, and `useVisitStore`. Auto-detect GPS on mount; when position updates, record `'gps_detect'` visit and trigger `fetchKuliner(position.lat, position.lng, radius, kategori)`. Render `<SearchSidebar />` and `<MapContainer>` with OpenStreetMap `<TileLayer>`, `<UserMarker />`, dashed blue `<Circle center={[center.lat, center.lng]} radius={radius} pathOptions={{ color: '#2563eb', dashArray: '6 6', fillOpacity: 0.08 }} />`, `<KulinerMarkers />`, and a helper child component using `useMap()` to `flyTo` the active coordinate.
- In `AnalysisPage.jsx`: connect `useGeolocation`, `useOverpass`, `useVisitStore`, and `useScoring`. Load competitor POIs (radius `3000`, kategori `'all'`) around active center on mount. Maintain layer toggles (`showMarkers`, `showCompetitorHeat`, `showDemandHeat`, `showZones`) and `zones` state. Clicking `"Hitung Zona"` reads current `mapRef` bounds (falling back to a `±0.015` degree box around center) and runs `calculateZones(bounds, data, visits)`. Clicking `"Generate Simulasi"` calls `loadSimulatedData(center.lat, center.lng, 500)`. Clicking `"Reset Data"` calls `clearVisits()` and resets `zones` to `[]`. Render `<AnalysisSidebar />` and `<MapContainer>` with conditional `<KulinerMarkers />`, competitor `<HeatmapLayer points={competitorHeatPoints} options={{ gradient: COMPETITOR_HEAT_GRADIENT }} />`, demand `<HeatmapLayer points={demandHeatPoints} options={{ gradient: DEMAND_HEAT_GRADIENT }} />`, and `<ZoneRectangles zones={zones} />`.
- In `App.jsx`: configure `<BrowserRouter>` with `<Route element={<Layout />}>`, `<Route path="/" element={<HomePage />} />`, and `<Route path="/analysis" element={<AnalysisPage />} />`.
- In `main.jsx`: import `'leaflet/dist/leaflet.css'`, `'./index.css'`, and render `<App />`.

- [x] **Step 4: Run the full test suite and production build to verify everything passes**

Run: `npx --prefix umkm-kuliner-gps vitest run`
Expected: PASS (all 9 test suites pass).

Run: `npm --prefix umkm-kuliner-gps run build`
Expected: PASS (`vite build` completes with exit code 0 and outputs `dist/`).

- [x] **Step 5: Commit**

```bash
git add umkm-kuliner-gps/src
git commit -m "feat: complete Layout, HomePage, AnalysisPage, routing, and build verification (F8)"
```
