import { useEffect, useRef } from 'react';
import { Rectangle, Popup } from 'react-leaflet';

const getZoneKey = (zone) =>
  zone?.center ? `${zone.center[0]}-${zone.center[1]}` : null;

export default function ZoneRectangles({ zones = [], selectedZone = null, onSelectZone }) {
  const rectRefs = useRef({});
  const selectedKey = getZoneKey(selectedZone);

  useEffect(() => {
    if (selectedKey && rectRefs.current[selectedKey]) {
      rectRefs.current[selectedKey].bringToFront?.();
      rectRefs.current[selectedKey].openPopup?.();
    }
  }, [selectedKey, zones]);

  if (!zones || zones.length === 0) return null;

  return (
    <>
      {zones.map((zone, idx) => {
        const zoneKey = getZoneKey(zone) || `idx-${idx}`;
        const isSelected = Boolean(selectedKey && zoneKey === selectedKey);

        return (
          <Rectangle
            key={`zone-${idx}-${zoneKey}`}
            ref={(el) => {
              if (el) {
                rectRefs.current[zoneKey] = el;
              } else {
                delete rectRefs.current[zoneKey];
              }
            }}
            bounds={zone.bounds}
            eventHandlers={{
              click: () => onSelectZone?.(zone),
            }}
            pathOptions={{
              color: isSelected ? '#0f172a' : zone.color,
              fillColor: zone.color,
              fillOpacity: isSelected ? 0.55 : 0.35,
              weight: isSelected ? 4.5 : 1.5,
            }}
          >
          <Popup>
            <div className="min-w-[180px] text-sm space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">
                  {zone.emoji} Skor: {zone.score}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${zone.bg}`}>
                  {zone.label}
                </span>
              </div>
              <div className="text-xs text-slate-600 pt-1 space-y-0.5">
                <p>Kompetitor (400m): <strong>{zone.nKompetitor}</strong></p>
                <p>Minat Konsumen (400m): <strong>{zone.nVisits}</strong></p>
                <p>Demand Score: <strong>{zone.demandScore}</strong></p>
                <p>Competition Score: <strong>{zone.competitionScore}</strong></p>
              </div>
            </div>
          </Popup>
        </Rectangle>
        );
      })}
    </>
  );
}
