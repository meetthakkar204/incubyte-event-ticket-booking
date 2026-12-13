import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdmin = user?.role === 'admin';
  const brandTarget = isAdmin ? '/admin' : '/';
  const isAuthPage =
    location.pathname === '/login' || location.pathname === '/register';

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const isActive = (path) =>
    location.pathname === path
      ? 'bg-[#1C2B3A] text-white'
      : 'text-[#1C2B3A] hover:bg-slate-100';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:h-16">
        <Link
          to={brandTarget}
          className="flex shrink-0 items-center gap-2"
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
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
          <span className="text-lg font-bold tracking-tight text-[#1C2B3A] whitespace-nowrap">
            Ticket<span className="text-[#00BCD4]">Setu</span>
          </span>
        </Link>

        {user && (
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-2 md:flex"
          >
            {isAdmin ? (
              <Link
                to="/admin"
                className={`rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition ${isActive('/admin')}`}
              >
                Admin Console
              </Link>
            ) : (
              <>
                <Link
                  to="/"
                  className={`rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition ${isActive('/')}`}
                >
                  Events
                </Link>
                <Link
                  to="/my-bookings"
                  className={`rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition ${isActive('/my-bookings')}`}
                >
                  My Bookings
                </Link>
              </>
            )}
          </nav>
        )}

        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <>
              <span className="hidden items-center gap-1.5 text-sm text-slate-600 lg:inline-flex">
                <span className="max-w-[140px] truncate font-medium text-[#1C2B3A]">
                  {user.name}
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold uppercase text-[#1C2B3A]">
                  {user.role}
                </span>
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-[#1C2B3A] whitespace-nowrap transition hover:bg-slate-50"
              >
                Logout
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-[#1C2B3A] hover:bg-slate-100 md:hidden"
              >
                {mobileMenuOpen ? (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`rounded-md px-2.5 py-1.5 text-sm font-medium whitespace-nowrap transition sm:px-3 ${
                  isAuthPage && location.pathname === '/login'
                    ? 'bg-slate-100 text-[#1C2B3A]'
                    : 'text-[#1C2B3A] hover:bg-slate-100'
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-[#00BCD4] px-3 py-1.5 text-sm font-semibold text-white whitespace-nowrap transition hover:bg-[#00acc1]"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>

      {user && mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2 text-xs text-slate-500">
            <span className="truncate font-medium text-[#1C2B3A]">
              {user.name}
            </span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold uppercase text-[#1C2B3A]">
              {user.role}
            </span>
          </div>
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {isAdmin ? (
              <Link
                to="/admin"
                className={`rounded-md px-3 py-2 text-sm font-medium transition ${isActive('/admin')}`}
              >
                Admin Console
              </Link>
            ) : (
              <>
                <Link
                  to="/"
                  className={`rounded-md px-3 py-2 text-sm font-medium transition ${isActive('/')}`}
                >
                  Events
                </Link>
                <Link
                  to="/my-bookings"
                  className={`rounded-md px-3 py-2 text-sm font-medium transition ${isActive('/my-bookings')}`}
                >
                  My Bookings
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
