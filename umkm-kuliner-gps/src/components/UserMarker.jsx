import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const userIcon = L.divIcon({
  className: 'custom-user-marker',
  html: `<div style="width:18px;height:18px;border-radius:9999px;background:#2563eb;border:3px solid #ffffff;box-shadow:0 0 0 4px rgba(37,99,235,0.28);"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

export default function UserMarker({ position, accuracy }) {
  if (!position) return null;

  return (
    <Marker position={[position.lat, position.lng]} icon={userIcon}>
      <Popup>
        <div className="text-sm">
          <p className="font-semibold text-blue-700">Lokasi Anda</p>
          <p className="text-xs text-slate-600 mt-1">
            {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
          </p>
          {accuracy != null && (
            <p className="text-xs text-slate-600">Akurasi: ±{accuracy} m</p>
          )}
        </div>
      </Popup>
    </Marker>
  );
}
