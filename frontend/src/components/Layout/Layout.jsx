import { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const NAV = [
  { to: '/',           label: 'Dashboard',   exact: true,
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <rect x="2" y="2" width="7" height="7" rx="1.5"/>
        <rect x="11" y="2" width="7" height="7" rx="1.5"/>
        <rect x="2" y="11" width="7" height="7" rx="1.5"/>
        <rect x="11" y="11" width="7" height="7" rx="1.5"/>
      </svg>
    )
  },
  { to: '/proyectos',  label: 'Obras',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <path d="M10 1L2 6v12h5v-5h6v5h5V6L10 1zm0 2.5L16 8v9h-2v-5H6v5H4V8l6-4.5z"/>
      </svg>
    )
  },
  { to: '/gastos',     label: 'Gastos',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-14a3 3 0 00-2.83 4H6a1 1 0 100 2h.17A3 3 0 1011 4zm-1 2a1 1 0 100 2 1 1 0 000-2z"/>
      </svg>
    )
  },
  { to: '/ingresos',   label: 'Ingresos',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"/>
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z"/>
      </svg>
    )
  },
  { to: '/reportes',   label: 'Reportes',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"/>
      </svg>
    )
  },
  { to: '/categorias', label: 'Categorías',
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM14 11a1 1 0 011 1v1h1a1 1 0 110 2h-1v1a1 1 0 11-2 0v-1h-1a1 1 0 110-2h1v-1a1 1 0 011-1z"/>
      </svg>
    )
  },
];

function NavItem({ item, onClick }) {
  return (
    <NavLink
      to={item.to}
      end={item.exact}
      onClick={onClick}
      className={({ isActive }) =>
        isActive ? 'nav-link-active' : 'nav-link-inactive'
      }
    >
      {item.icon}
      <span>{item.label}</span>
    </NavLink>
  );
}

export default function Layout({ children }) {
  const { isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const el = document.querySelector('main');
    if (!el) return;
    const handler = () => setScrolled(el.scrollTop > 10);
    el.addEventListener('scroll', handler);
    return () => el.removeEventListener('scroll', handler);
  }, []);

  const handleLogout = () => {
    logout();
    toast('Hasta pronto', { icon: '👋' });
    navigate('/login');
  };

  return (
    <div className="flex h-screen overflow-hidden">

      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-ink/50 backdrop-blur-sm z-20 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* ─── SIDEBAR ─────────────────────── */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-30 flex flex-col w-64
          bg-sidebar-grad text-white
          transform transition-transform duration-300 ease-spring
          ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{ background: 'linear-gradient(160deg, #0d1f0d 0%, #1a3a1a 60%, #1e3d1e 100%)' }}
      >
        {/* Decorative orb */}
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-10 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #4ade80, transparent 70%)', transform: 'translate(30%, -30%)' }} />

        {/* Logo */}
        <div className="px-6 py-7 relative">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-g-500 flex items-center justify-center
                              shadow-lg shadow-g-500/40 text-xl">
                🏗️
              </div>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-g-400 rounded-full
                               border-2 border-g-900 animate-pulse-soft" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white tracking-wide leading-none">
                El Chapaco
              </h1>
              <p className="text-g-400 text-xs mt-0.5 tracking-widest uppercase">
                Control de Gastos
              </p>
            </div>
          </div>
        </div>

        {/* Role badge */}
        <div className="px-6 pb-4">
          <div className={`
            flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold
            ${isAdmin
              ? 'bg-g-500/20 text-g-300 border border-g-500/30'
              : 'bg-white/5 text-white/50 border border-white/10'}
          `}>
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${isAdmin ? 'bg-g-400 animate-pulse' : 'bg-white/30'}`} />
            {isAdmin ? 'Administrador' : 'Solo visualización'}
          </div>
        </div>

        {/* Divider */}
        <div className="mx-6 border-t border-white/10 mb-4" />

        {/* Nav */}
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          <p className="text-xs text-white/30 uppercase tracking-widest font-semibold px-4 pb-2">
            Módulos
          </p>
          {NAV.map((item) => (
            <NavItem key={item.to} item={item} onClick={() => setOpen(false)} />
          ))}
        </nav>

        {/* Bottom */}
        <div className="px-4 py-5 space-y-2 border-t border-white/10">
          {isAdmin ? (
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm
                         font-medium text-white/40 hover:text-white hover:bg-white/10
                         transition-all duration-200"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                <path fillRule="evenodd" d="M3 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z"/>
              </svg>
              Cerrar sesión
            </button>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm
                         font-semibold text-g-400 hover:text-g-200 hover:bg-g-500/10
                         transition-all duration-200 border border-g-500/30"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                <path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"/>
              </svg>
              Iniciar sesión
            </button>
          )}
          <p className="text-xs text-white/20 px-4">v1.0.0 · Sistema Local</p>
        </div>
      </aside>

      {/* ─── MAIN ────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Topbar */}
        <header className={`
          h-16 flex items-center justify-between px-6 flex-shrink-0
          bg-white/80 backdrop-blur-md
          transition-all duration-300
          ${scrolled ? 'border-b border-surface-border shadow-sm' : 'border-b border-transparent'}
        `}>
          <button className="lg:hidden btn-icon" onClick={() => setOpen(true)}>
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
              <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"/>
            </svg>
          </button>

          <div className="hidden lg:block" />

          <div className="flex items-center gap-3">
            {!isAdmin && (
              <button
                onClick={() => navigate('/login')}
                className="btn-sm bg-g-500 text-white hover:bg-g-600 shadow-sm hidden sm:flex"
              >
                <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                  <path d="M8 1a3.5 3.5 0 100 7 3.5 3.5 0 000-7zm-5 9a3 3 0 00-3 3v1h16v-1a3 3 0 00-3-3H3z"/>
                </svg>
                Ingresar como admin
              </button>
            )}
            <div className="w-9 h-9 rounded-xl bg-g-100 border border-g-200 flex items-center
                            justify-center font-bold text-g-700 text-sm select-none">
              {isAdmin ? 'A' : 'V'}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 lg:p-8 max-w-[1400px] mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
