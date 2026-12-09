import { BarChart3, Sparkles, Trash2, Layers, RefreshCw } from 'lucide-react';
import TopZonesList from './TopZonesList';
import Legend from './Legend';

const LAYER_ITEMS = [
  { key: 'showMarkers', label: 'Marker Kompetitor' },
  { key: 'showCompetitorHeat', label: 'Heatmap Kompetitor' },
  { key: 'showDemandHeat', label: 'Heatmap Minat Konsumen' },
  { key: 'showZones', label: 'Zona Rekomendasi' },
];

export default function AnalysisSidebar({
  layers,
  onToggleLayer,
  onCalculateZones,
  onSimulate,
  onReset,
  zones = [],
  competitorCount = 0,
  visitCount = 0,
  loading = false,
  error = null,
  onRetryFetch,
  selectedZone = null,
  onSelectZone,
}) {
  return (
    <aside className="w-full md:w-80 lg:w-96 bg-white border-r border-slate-200 flex flex-col h-1/2 md:h-full shrink-0">
      <div className="p-4 border-b border-slate-200 space-y-3">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
            <Layers className="w-3.5 h-3.5" /> Layer Peta
          </h2>
          <div className="space-y-1.5">
            {LAYER_ITEMS.map(({ key, label }) => (
              <label
                key={key}
                className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={Boolean(layers?.[key])}
                  onChange={() => onToggleLayer?.(key)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
            <span className="text-slate-500 block">Kompetitor</span>
            <strong className="text-slate-900 text-sm">
              {loading ? 'Memuat...' : competitorCount}
            </strong>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
            <span className="text-slate-500 block">Titik Minat</span>
            <strong className="text-slate-900 text-sm">{visitCount}</strong>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5 space-y-1.5"
          >
            <p>{error}</p>
            {onRetryFetch && (
              <button
                type="button"
                onClick={onRetryFetch}
                disabled={loading}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-600 text-white font-medium hover:bg-red-700 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Muat Ulang Data
              </button>
            )}
          </div>
        )}

        <div className="space-y-2">
          <button
            type="button"
            onClick={onCalculateZones}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
          >
            <BarChart3 className="w-4 h-4" />
            Hitung Zona
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onSimulate}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Generate Simulasi
            </button>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-300 text-xs font-medium hover:bg-slate-200 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset Data
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Top 10 Zona Potensial
          </h3>
          <TopZonesList
            zones={zones}
            selectedZone={selectedZone}
            onSelectZone={onSelectZone}
          />
        </div>

        <div className="pt-2 border-t border-slate-200">
          <Legend />
        </div>
      </div>
    </aside>
  );
}
