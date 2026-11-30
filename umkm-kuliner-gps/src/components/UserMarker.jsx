import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const createUserIcon = (isManual) =>
  L.divIcon({
    className: 'custom-user-marker',
    html: isManual
      ? `<div style="width:18px;height:18px;border-radius:9999px;background:#d97706;border:3px solid #ffffff;box-shadow:0 0 0 4px rgba(217,119,6,0.28);"></div>`
      : `<div style="width:18px;height:18px;border-radius:9999px;background:#2563eb;border:3px solid #ffffff;box-shadow:0 0 0 4px rgba(37,99,235,0.28);"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });

const gpsIcon = createUserIcon(false);
const manualIcon = createUserIcon(true);

export default function UserMarker({ position, accuracy, isManual = false }) {
  if (!position) return null;

  return (
    <Marker position={[position.lat, position.lng]} icon={isManual ? manualIcon : gpsIcon}>
      <Popup>
        <div className="text-sm">
          <p className={`font-semibold ${isManual ? 'text-amber-700' : 'text-blue-700'}`}>
            {isManual ? 'Lokasi Dipilih (Manual)' : 'Lokasi Anda (GPS)'}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
          </p>
          {accuracy != null && !isManual && (
            <p className="text-xs text-slate-600">Akurasi: ±{accuracy} m</p>
          )}
          <p className="text-[11px] text-slate-500 mt-1">Klik peta untuk geser lokasi</p>
        </div>
      </Popup>
    </Marker>
  );
}
