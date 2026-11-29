const LEGEND_ITEMS = [
  { range: '≥ 75', label: 'Sangat Potensial', color: '#2ecc71' },
  { range: '50 - 74.9', label: 'Potensial', color: '#f1c40f' },
  { range: '25 - 49.9', label: 'Cukup', color: '#e67e22' },
  { range: '< 25', label: 'Kurang Potensial', color: '#e74c3c' },
];

export default function Legend() {
  return (
    <div className="space-y-1.5">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        Legenda Skor
      </h3>
      <ul className="space-y-1 text-xs text-slate-700">
        {LEGEND_ITEMS.map((item) => (
          <li key={item.label} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <span
                className="inline-block w-3.5 h-3.5 rounded-sm border border-black/10"
                style={{ backgroundColor: item.color }}
              />
              <span>{item.label}</span>
            </span>
            <span className="font-mono text-[11px] text-slate-500">{item.range}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
