import { Link, useLocation } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  const location = useLocation();
  const isAdmin = user?.role === 'admin';
  const brandTarget = isAdmin ? '/admin' : '/';

  const isActive = (path) =>
    location.pathname === path
      ? 'bg-[#1C2B3A] text-white'
      : 'text-[#1C2B3A] hover:bg-slate-100';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link to={brandTarget} className="flex items-center gap-2.5">
          <svg
            width="34"
            height="34"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect width="36" height="36" rx="8" fill="#1C2B3A" />
            <path
              d="M8 12C8 10.8954 8.89543 10 10 10H26C27.1046 10 28 10.8954 28 12V15.5C26.6193 15.5 25.5 16.6193 25.5 18C25.5 19.3807 26.6193 20.5 28 20.5V24C28 25.1046 27.1046 26 26 26H10C8.89543 26 8 25.1046 8 24V20.5C9.38071 20.5 10.5 19.3807 10.5 18C10.5 16.6193 9.38071 15.5 8 15.5V12Z"
              stroke="#00BCD4"
              strokeWidth="2"
            />
            <path
              d="M15 15H21M18 15V21"
              stroke="#4CAF50"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <div>
            <span className="text-lg font-bold tracking-tight text-[#1C2B3A]">
              Ticket<span className="text-[#00BCD4]">Setu</span>
            </span>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-2">
          {isAdmin ? (
            <Link
              to="/admin"
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${isActive('/admin')}`}
            >
              Admin Console
            </Link>
          ) : (
            <>
              <Link
                to="/"
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${isActive('/')}`}
              >
                Events
              </Link>
              {user && (
                <Link
                  to="/my-bookings"
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${isActive('/my-bookings')}`}
                >
                  My Bookings
                </Link>
              )}
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden text-sm text-slate-600 sm:inline">
                {user.name}{' '}
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold uppercase text-[#1C2B3A]">
                  {user.role}
                </span>
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-[#1C2B3A] hover:bg-slate-50"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-md px-3 py-1.5 text-sm font-medium text-[#1C2B3A] hover:bg-slate-100"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-[#00BCD4] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#00acc1]"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}