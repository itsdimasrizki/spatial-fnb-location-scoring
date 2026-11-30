import { useMapEvents } from 'react-leaflet';
import { LocateFixed, RefreshCw } from 'lucide-react';

/**
 * Listens for map click events and forwards the clicked coordinates.
 */
export function MapClickHandler({ onSelectLocation }) {
  useMapEvents({
    click(e) {
      if (e?.latlng) {
        onSelectLocation?.(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

/**
 * Floating map button to refresh and snap back to the user's current GPS location.
 */
export function RefreshLocationButton({ onRefresh, loading = false, isManual = false }) {
  return (
    <button
      type="button"
      onClick={onRefresh}
      disabled={loading}
      title="Kembali ke lokasi GPS saat ini"
      aria-label="Refresh lokasi GPS"
      className={`absolute top-3 right-3 z-[1000] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold shadow-md border transition-colors cursor-pointer disabled:opacity-60 ${
        isManual
          ? 'bg-blue-600 text-white border-blue-700 hover:bg-blue-700'
          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
      }`}
    >
      {loading ? (
        <RefreshCw className="w-4 h-4 animate-spin" />
      ) : (
        <LocateFixed className="w-4 h-4" />
      )}
      <span>{loading ? 'Mendeteksi...' : 'Refresh Lokasi'}</span>
    </button>
  );
}
