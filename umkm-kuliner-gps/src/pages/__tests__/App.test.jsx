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
    addLayer: vi.fn(),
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
