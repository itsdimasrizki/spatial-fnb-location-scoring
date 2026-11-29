import { NavLink, Outlet } from 'react-router-dom';

export default function Layout() {
  const navLinkClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-600 text-white'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="h-full flex flex-col bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between shrink-0 z-20">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-slate-900">🍜 UMKM Kuliner GPS</span>
          <span className="hidden sm:inline-block text-xs text-slate-500 border-l border-slate-200 pl-2">
            LBS &amp; GEOINT Analytics
          </span>
        </div>
        <nav className="flex items-center gap-2">
          <NavLink to="/" end className={navLinkClass}>
            Pencarian
          </NavLink>
          <NavLink to="/analysis" className={navLinkClass}>
            Analisis
          </NavLink>
        </nav>
      </header>
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
