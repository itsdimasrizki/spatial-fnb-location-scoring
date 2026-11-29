export default function TopZonesList({ zones = [], onSelectZone }) {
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
      {topZones.map((zone, idx) => (
        <li
          key={`top-zone-${idx}-${zone.center[0]}-${zone.center[1]}`}
          onClick={() => onSelectZone?.(zone)}
          className="p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors"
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
      ))}
    </ul>
  );
}
