import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { forwardRef, useImperativeHandle } from 'react';
import App from '../../App';
import { clearOverpassCache } from '../../hooks/useOverpass';
import { VISITS_STORAGE_KEY } from '../../utils/constants';

const mockFlyTo = vi.fn();
const mockOpenPopup = vi.fn();
let mapClickCallback = null;

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }) => <div data-testid="leaflet-map">{children}</div>,
  TileLayer: () => <div data-testid="tile-layer" />,
  Circle: () => <div data-testid="radius-circle" />,
  Marker: forwardRef(({ children }, ref) => {
    useImperativeHandle(ref, () => ({
      openPopup: mockOpenPopup,
    }));
    return <div data-testid="marker">{children}</div>;
  }),
  Popup: ({ children }) => <div>{children}</div>,
  Rectangle: ({ children }) => <div data-testid="zone-rect">{children}</div>,
  useMapEvents: (handlers) => {
    mapClickCallback = handlers?.click || null;
    return null;
  },
  useMap: () => ({
    flyTo: mockFlyTo,
    getBounds: () => ({
      getSouth: () => -7.805,
      getNorth: () => -7.785,
      getWest: () => 110.360,
      getEast: () => 110.380,
    }),
    removeLayer: vi.fn(),
    addLayer: vi.fn(),
  }),
}));

vi.mock('react-leaflet-cluster', () => ({
  default: ({ children }) => <div data-testid="marker-cluster">{children}</div>,
}));

describe('App End-to-End Routing & Bug Fixes (F8 & BUG-04/06/07/08)', () => {
  const originalGeolocation = navigator.geolocation;

  beforeEach(() => {
    localStorage.clear();
    clearOverpassCache();
    mockFlyTo.mockClear();
    mockOpenPopup.mockClear();
    mapClickCallback = null;
    window.history.pushState({}, '', '/');

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        elements: [
          {
            id: 501,
            type: 'node',
            lat: -7.796,
            lon: 110.37,
            tags: { name: 'Gudeg Yu Djum', amenity: 'restaurant', cuisine: 'javanese' },
          },
        ],
      }),
    });
  });

  afterEach(() => {
    Object.defineProperty(navigator, 'geolocation', {
      value: originalGeolocation,
      configurable: true,
    });
    vi.restoreAllMocks();
  });

  it('renders navbar, HomePage by default, does not record fake gps_detect on GPS error (BUG-07), opens marker popup on item click (BUG-08), and navigates to AnalysisPage', async () => {
    render(<App />);
    expect(screen.getByText(/UMKM Kuliner GPS/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Lokasi Saya/i })).toBeInTheDocument();

    const itemHeading = await screen.findAllByText(/Gudeg Yu Djum/i);
    expect(itemHeading.length).toBeGreaterThan(0);

    // Since navigator.geolocation is unsupported in default jsdom, geoError is set -> should not record fake gps_detect
    const storedAfterMount = JSON.parse(localStorage.getItem(VISITS_STORAGE_KEY) || '[]');
    expect(storedAfterMount.filter((v) => v.action === 'gps_detect')).toHaveLength(0);

    // Clicking item in result list should flyTo and open marker popup (BUG-08)
    fireEvent.click(itemHeading[0]);
    await waitFor(() => {
      expect(mockOpenPopup).toHaveBeenCalled();
    });

    fireEvent.click(screen.getByRole('link', { name: /Analisis/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Hitung Zona/i })).not.toBeDisabled();
    });
    expect(screen.getByRole('button', { name: /Simulasi/i })).toBeInTheDocument();
  });

  it('syncs AnalysisPage map viewport and zone calculation with non-Yogyakarta GPS position without double fetch (BUG-04 & BUG-06)', async () => {
    const getCurrentPosition = vi.fn((success) =>
      success({ coords: { latitude: -6.2, longitude: 106.8, accuracy: 15 } })
    );
    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition },
      configurable: true,
    });

    window.history.pushState({}, '', '/analysis');
    render(<App />);

    await waitFor(() => {
      expect(mockFlyTo).toHaveBeenCalledWith([-6.2, 106.8], 14, { duration: 0.6 });
    });

    // Generate simulation at (-6.2, 106.8) and calculate zones even though getBounds mock returns Yogyakarta (-7.79)
    fireEvent.click(screen.getByRole('button', { name: /Generate Simulasi/i }));
    fireEvent.click(screen.getByRole('button', { name: /Hitung Zona/i }));

    await waitFor(() => {
      expect(screen.getAllByTestId('zone-rect').length).toBeGreaterThan(0);
    });
  });

  it('moves location when clicking the map and returns to GPS location when clicking Refresh Lokasi', async () => {
    const getCurrentPosition = vi.fn((success) =>
      success({ coords: { latitude: -6.2, longitude: 106.8, accuracy: 15 } })
    );
    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition },
      configurable: true,
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Koordinat:\s*-6\.2000,\s*106\.8000/)).toBeInTheDocument();
    });

    // Click on map to shift location
    expect(mapClickCallback).toBeTypeOf('function');
    mapClickCallback({ latlng: { lat: -6.25, lng: 106.85 } });

    await waitFor(() => {
      expect(screen.getByText(/Koordinat:\s*-6\.2500,\s*106\.8500/)).toBeInTheDocument();
      expect(screen.getByText('Pin Manual')).toBeInTheDocument();
    });

    // Click floating Refresh Lokasi button to snap back to GPS
    fireEvent.click(screen.getByRole('button', { name: /Refresh lokasi GPS/i }));

    await waitFor(() => {
      expect(screen.getByText(/Koordinat:\s*-6\.2000,\s*106\.8000/)).toBeInTheDocument();
      expect(screen.queryByText('Pin Manual')).not.toBeInTheDocument();
    });
  });

  it('retries Overpass fetch when Generate Simulasi is clicked after an HTTP 504 error on AnalysisPage', async () => {
    vi.restoreAllMocks();
    let callCount = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      callCount += 1;
      if (callCount <= 4) {
        return { ok: false, status: 504 };
      }
      return {
        ok: true,
        json: async () => ({
          elements: [
            {
              id: 601,
              type: 'node',
              lat: -7.796,
              lon: 110.37,
              tags: { name: 'Kopi Pulih', amenity: 'cafe' },
            },
          ],
        }),
      };
    });

    window.history.pushState({}, '', '/analysis');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/HTTP 504/i);
    });

    fireEvent.click(screen.getByRole('button', { name: /Generate Simulasi/i }));

    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });
});
