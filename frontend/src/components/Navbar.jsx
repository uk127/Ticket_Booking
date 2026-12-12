import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenu, setMobileMenu] = useState(false);

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  const navLinkClass = (path, mobile = false) => {
    const active = location.pathname === path;
    if (mobile) {
      return `block px-3 py-2.5 rounded-lg text-sm font-medium transition ${
        active
          ? 'bg-brand-50 text-brand-700 font-semibold'
          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
      }`;
    }
    return `px-3.5 py-2 rounded-lg text-sm font-medium transition ${
      active
        ? 'bg-brand-50 text-brand-700 font-semibold'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;
  };

  const handleLogout = () => {
    logout();
    setMobileMenu(false);
    navigate('/login');
  };

  return (
    <nav className="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2.5 group" onClick={() => setMobileMenu(false)}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-bold text-base shadow-sm group-hover:shadow transition">
              <img src="../../assets/movie1.png"/>
            </div>
            <span className="font-bold text-4xl tracking-tight text-slate-900 italic">
              TICKet<span className="text-brand-600 m-0.5 italic">BOOKit</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1.5">
            <Link to="/" className={navLinkClass('/')}>
              Events
            </Link>
            {!isAuthPage && (
              <Link to="/my-bookings" className={navLinkClass('/my-bookings')}>
                My Bookings
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" className={navLinkClass('/admin')}>
                Admin
              </Link>
            )}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {!user ? (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-brand-600 rounded-lg hover:bg-slate-50 transition"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-brand-600 rounded-lg hover:bg-brand-700 shadow-sm transition"
                >
                  Sign up
                </Link>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200">
                  <div className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center">
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="text-sm font-medium text-slate-700 max-w-[140px] truncate">
                    {user.name}
                  </span>
                  {user.role === 'admin' && (
                    <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded bg-brand-100 text-brand-700">
                      Admin
                    </span>
                  )}
                </div>
                <button
                  onClick={handleLogout}
                  className="px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenu}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenu ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileMenu && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <div className="px-4 py-3 space-y-1.5">
            <Link to="/" onClick={() => setMobileMenu(false)} className={navLinkClass('/', true)}>
              Events
            </Link>
            {!isAuthPage && (
              <Link to="/my-bookings" onClick={() => setMobileMenu(false)} className={navLinkClass('/my-bookings', true)}>
                My Bookings
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" onClick={() => setMobileMenu(false)} className={navLinkClass('/admin', true)}>
                Admin
              </Link>
            )}
            <div className="pt-2 mt-2 border-t border-slate-100 space-y-2">
              {!user ? (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenu(false)}
                    className="block w-full text-center px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 border border-slate-200 hover:bg-slate-50"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenu(false)}
                    className="block w-full text-center px-3 py-2.5 rounded-lg text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700"
                  >
                    Sign up
                  </Link>
                </>
              ) : (
                <div className="flex items-center justify-between px-2 py-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {user.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="text-sm font-medium text-slate-800 truncate">{user.name}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition shrink-0"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
