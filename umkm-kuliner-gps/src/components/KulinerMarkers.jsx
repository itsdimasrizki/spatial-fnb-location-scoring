import { useEffect, useRef } from 'react';
import { Marker, Popup } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import { formatDistance } from '../utils/formatters';

const kulinerIcon = L.divIcon({
  className: 'custom-kuliner-marker',
  html: `<div style="width:26px;height:26px;border-radius:9999px;background:#ea580c;border:2px solid #ffffff;color:#ffffff;display:flex;align-items:center;justify-content:center;font-size:13px;box-shadow:0 2px 6px rgba(0,0,0,0.3);">🍜</div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
});

export default function KulinerMarkers({
  items = [],
  selectedId = null,
  onSelectMarker,
  onClickRoute,
}) {
  const markerRefs = useRef({});

  useEffect(() => {
    if (selectedId != null && markerRefs.current[selectedId]) {
      markerRefs.current[selectedId].openPopup?.();
    }
  }, [selectedId, items]);

  if (!items || items.length === 0) return null;

  return (
    <MarkerClusterGroup chunkedLoading>
      {items.map((item) => (
        <Marker
          key={`${item.type || 'poi'}-${item.id}`}
          ref={(el) => {
            if (el) {
              markerRefs.current[item.id] = el;
            } else {
              delete markerRefs.current[item.id];
            }
          }}
          position={[item.latitude, item.longitude]}
          icon={kulinerIcon}
          eventHandlers={{
            click: () => onSelectMarker?.(item),
          }}
        >
          <Popup>
            <div className="min-w-[190px] text-sm space-y-1">
              <h3 className="font-bold text-slate-900 leading-snug">{item.nama}</h3>
              <p className="text-xs text-orange-700 font-medium capitalize">
                {item.kategori?.replace(/_/g, ' ')}
                {item.cuisine && item.cuisine !== '-' ? ` · ${item.cuisine}` : ''}
              </p>
              {item.jarak != null && (
                <p className="text-xs text-slate-700">
                  Jarak: <span className="font-semibold">{formatDistance(item.jarak)}</span>
                </p>
              )}
              {item.alamat && item.alamat !== '-' && (
                <p className="text-xs text-slate-600">Alamat: {item.alamat}</p>
              )}
              {item.jamBuka && item.jamBuka !== '-' && (
                <p className="text-xs text-slate-600">Buka: {item.jamBuka}</p>
              )}
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${item.latitude},${item.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onClickRoute?.(item)}
                className="inline-block mt-1.5 px-2.5 py-1 rounded bg-blue-600 text-white! no-underline text-xs font-medium hover:bg-blue-700"
              >
                Rute Google Maps
              </a>
            </div>
          </Popup>
        </Marker>
      ))}
    </MarkerClusterGroup>
  );
}
