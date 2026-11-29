import { MapPin, ExternalLink } from 'lucide-react';
import { formatDistance } from '../utils/formatters';

export default function ResultList({
  items = [],
  loading = false,
  selectedId = null,
  onSelectItem,
  onClickRoute,
}) {
  if (loading) {
    return (
      <div className="p-4 text-sm text-slate-500 text-center">
        Memuat data kuliner dari OpenStreetMap...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="p-4 text-sm text-slate-500 text-center">
        Belum ada hasil. Klik &quot;Cari Kuliner&quot; untuk mencari UMKM terdekat.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-200">
      {items.map((item, idx) => {
        const isSelected = selectedId === item.id;
        return (
          <li
            key={`${item.type || 'poi'}-${item.id}`}
            onClick={() => onSelectItem?.(item)}
            className={`p-3 cursor-pointer transition-colors ${
              isSelected ? 'bg-blue-50 border-l-4 border-l-blue-600' : 'hover:bg-slate-50'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-orange-100 text-orange-700 text-xs font-bold shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {item.nama}
                  </p>
                  <p className="text-xs text-slate-500 capitalize">
                    {item.kategori?.replace(/_/g, ' ')}
                    {item.alamat && item.alamat !== '-' ? ` · ${item.alamat}` : ''}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full shrink-0">
                <MapPin className="w-3 h-3" />
                {formatDistance(item.jarak)}
              </span>
            </div>
            <div className="mt-1.5 pl-8 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                {item.jamBuka && item.jamBuka !== '-' ? `Buka: ${item.jamBuka}` : 'Jam buka: -'}
              </span>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${item.latitude},${item.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.stopPropagation();
                  onClickRoute?.(item);
                }}
                className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline font-medium"
              >
                Rute <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
