import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenu, setMobileMenu] = useState(false);

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white font-bold text-sm">
              T
            </div>
            <Link to="/" className="font-bold text-xl tracking-tight text-brand-900">
              TicketBook
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                location.pathname === '/' ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Events
            </Link>
            {!isAuthPage && (
              <Link
                to="/my-bookings"
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  location.pathname === '/my-bookings'
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                My Bookings
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  location.pathname === '/admin'
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Admin
              </Link>
            )}
          </div>

          <div className="flex items-center gap-3">
            {!user ? (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-600 hover:text-brand-600"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-md hover:bg-brand-700 transition"
                >
                  Sign up
                </Link>
              </>
            ) : (
              <button
                onClick={() => { logout(); navigate('/login'); }}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-md transition"
              >
                <span>Sign out ({user.name})</span>
              </button>
            )}
          </div>

          <button
            className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-md"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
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
          <div className="px-3 pt-2 pb-3 space-y-1">
            <Link to="/" onClick={() => setMobileMenu(false)} className="block px-3 py-2 rounded-md text-base font-medium text-brand-600 bg-brand-50">
              Events
            </Link>
            {!isAuthPage && (
              <Link to="/my-bookings" onClick={() => setMobileMenu(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-600 hover:bg-slate-50">
                My Bookings
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" onClick={() => setMobileMenu(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-600 hover:bg-slate-50">
                Admin
              </Link>
            )}
            {!user ? (
              <>
                <Link to="/login" onClick={() => setMobileMenu(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-600 hover:bg-slate-50">
                  Sign in
                </Link>
                <Link to="/register" onClick={() => setMobileMenu(false)} className="block px-3 py-2 rounded-md text-base font-medium text-white bg-brand-600">
                  Sign up
                </Link>
              </>
            ) : (
              <button
                onClick={() => { logout(); navigate('/login'); setMobileMenu(false); }}
                className="block w-full text-left px-3 py-2 text-base font-medium text-slate-600 hover:bg-slate-50"
              >
                Sign out ({user.name})
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
