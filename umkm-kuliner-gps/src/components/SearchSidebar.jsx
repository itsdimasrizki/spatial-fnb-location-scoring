import { LocateFixed, Search } from 'lucide-react';
import { RADIUS_OPTIONS, KATEGORI_OPTIONS } from '../utils/constants';
import ResultList from './ResultList';

export default function SearchSidebar({
  position,
  accuracy,
  geoLoading,
  geoError,
  isManual = false,
  radius,
  onRadiusChange,
  kategori,
  onKategoriChange,
  onDetectLocation,
  onSearch,
  results = [],
  searchLoading,
  searchError,
  selectedId,
  onSelectItem,
  onClickRoute,
}) {
  return (
    <aside className="w-full md:w-80 lg:w-96 bg-white border-r border-slate-200 flex flex-col h-1/2 md:h-full shrink-0">
      <div className="p-4 border-b border-slate-200 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onDetectLocation}
            disabled={geoLoading}
            className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            <LocateFixed className="w-4 h-4" />
            {geoLoading ? 'Mendeteksi...' : 'Lokasi Saya'}
          </button>
          {accuracy != null && (
            <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg whitespace-nowrap">
              Akurasi: {accuracy} m
            </span>
          )}
        </div>

        {geoError && (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5">
            GPS fallback (Yogyakarta): {geoError}
          </p>
        )}

        {position && !geoError && (
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              Koordinat: {position.lat.toFixed(4)}, {position.lng.toFixed(4)}
            </span>
            <span
              className={`font-medium ${
                isManual ? 'text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded' : 'text-slate-400'
              }`}
            >
              {isManual ? 'Pin Manual' : 'Klik peta untuk geser'}
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="radius-select">
              Radius
            </label>
            <select
              id="radius-select"
              value={radius}
              onChange={(e) => onRadiusChange?.(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {RADIUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="kategori-select">
              Kategori
            </label>
            <select
              id="kategori-select"
              value={kategori}
              onChange={(e) => onKategoriChange?.(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {KATEGORI_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={onSearch}
          disabled={searchLoading}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700 disabled:opacity-50 cursor-pointer"
        >
          <Search className="w-4 h-4" />
          {searchLoading ? 'Mencari...' : 'Cari Kuliner'}
        </button>

        {searchError && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md px-2.5 py-1.5">
            {searchError}
          </p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        <ResultList
          items={results}
          loading={searchLoading}
          selectedId={selectedId}
          onSelectItem={onSelectItem}
          onClickRoute={onClickRoute}
        />
      </div>

      <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
        Total: {results.length} UMKM ditemukan
      </div>
    </aside>
  );
}
