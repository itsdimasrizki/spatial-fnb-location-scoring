import { Rectangle, Popup } from 'react-leaflet';

export default function ZoneRectangles({ zones = [] }) {
  if (!zones || zones.length === 0) return null;

  return (
    <>
      {zones.map((zone, idx) => (
        <Rectangle
          key={`zone-${idx}-${zone.center[0]}-${zone.center[1]}`}
          bounds={zone.bounds}
          pathOptions={{
            color: zone.color,
            fillColor: zone.color,
            fillOpacity: 0.35,
            weight: 1.5,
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
      ))}
    </>
  );
}
