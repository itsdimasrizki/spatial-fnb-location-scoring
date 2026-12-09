export default function TopZonesList({ zones = [], selectedZone = null, onSelectZone }) {
  const topZones = zones.slice(0, 10);

  if (topZones.length === 0) {
    return (
      <div className="text-xs text-slate-500 py-3 text-center">
        Belum ada zona dihitung. Klik &quot;Hitung Zona&quot; untuk menganalisis area peta.
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {topZones.map((zone, idx) => {
        const isSelected = Boolean(
          selectedZone?.center &&
            zone.center[0] === selectedZone.center[0] &&
            zone.center[1] === selectedZone.center[1]
        );

        return (
          <li
            key={`top-zone-${idx}-${zone.center[0]}-${zone.center[1]}`}
            onClick={() => onSelectZone?.(zone)}
            aria-current={isSelected ? 'true' : undefined}
            className={`p-2.5 rounded-lg border cursor-pointer transition-colors ${
              isSelected
                ? 'border-slate-900 bg-slate-100 ring-1 ring-slate-900'
                : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-slate-900">
                {idx + 1}. Skor {zone.score}
              </span>
              <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${zone.bg}`}>
                {zone.emoji} {zone.label}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Komp: {zone.nKompetitor} · Minat: {zone.nVisits}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
