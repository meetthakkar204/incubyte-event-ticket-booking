import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

function MenuIcon({ type }) {
  if (type === 'home') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    );
  }
  if (type === 'account') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    );
  }
  if (type === 'bookings') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
        <path d="M13 5v2M13 17v2M13 11v2" />
      </svg>
    );
  }
  if (type === 'admin') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
      </svg>
    );
  }
  if (type === 'contact') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

const THEME_MODES = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'System' },
];

export default function Navbar({ user, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeBtnRef = useRef(null);

  const isAdmin = user?.role === 'admin';
  const brandTarget = isAdmin ? '/admin' : '/';
  const isAuthPage =
    location.pathname === '/login' || location.pathname === '/register';

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!drawerOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [drawerOpen]);

  function handleDrawerLogout() {
    setDrawerOpen(false);
    onLogout();
    navigate('/login');
  }

  function cycleTheme() {
    const order = ['system', 'light', 'dark'];
    const idx = order.indexOf(theme);
    setTheme(order[(idx + 1) % order.length]);
  }

  const navItemClass = (path) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-[#1C2B3A] text-white dark:bg-[#00BCD4] dark:text-[#0B0F17]'
        : 'text-[#1C2B3A] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
    }`;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-[#0F1622]/95">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-4">
          <Link to={brandTarget} className="flex shrink-0 items-center gap-2">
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
            <span className="text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap dark:text-slate-100">
              Ticket<span className="text-[#00BCD4]">Setu</span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {!user && (
              <>
                <Link
                  to="/login"
                  className={`rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition sm:px-3 sm:text-sm ${
                    isAuthPage && location.pathname === '/login'
                      ? 'bg-slate-100 text-[#0F172A] dark:bg-slate-800 dark:text-white'
                      : 'text-[#0F172A] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-md bg-[#00BCD4] px-2.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap transition hover:bg-[#00acc1] sm:px-3 sm:text-sm"
                >
                  Register
                </Link>
              </>
            )}

            {user && (
              <span className="hidden items-center gap-1.5 pr-1 text-sm text-slate-600 dark:text-slate-300 sm:inline-flex">
                <span className="max-w-[140px] truncate font-medium text-[#0F172A] dark:text-slate-100">
                  {user.name}
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold uppercase text-[#1C2B3A] dark:bg-slate-800 dark:text-cyan-300">
                  {user.role}
                </span>
              </span>
            )}

            <button
              type="button"
              onClick={cycleTheme}
              aria-label={`Theme: ${theme}. Click to switch`}
              title={`Theme: ${theme}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-[#0F172A] transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span className="capitalize hidden sm:inline">{theme}</span>
              {theme === 'dark' ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              ) : theme === 'light' ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="5" />
                  <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
              )}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="app-navigation-drawer"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div className="fixed inset-0 z-50">
          <div
            data-testid="drawer-backdrop"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px] transition-opacity"
          />

          <aside
            id="app-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Application navigation"
            className="fixed inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl dark:border-l dark:border-slate-800 dark:bg-[#131A26]"
          >
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800 sm:h-16">
              <span className="text-base font-bold text-[#0F172A] dark:text-slate-100">
                Ticket<span className="text-[#00BCD4]">Setu</span> Menu
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {user && (
              <div className="border-b border-slate-100 bg-[#F7F8FA] px-4 py-3.5 dark:border-slate-800 dark:bg-[#0B0F17]">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-bold text-[#0F172A] dark:text-slate-100">
                    {user.name}
                  </p>
                  <span className="rounded bg-cyan-50 px-2 py-0.5 text-[11px] font-bold uppercase text-[#0891B2] dark:bg-cyan-950 dark:text-cyan-300">
                    {user.role}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                  {user.email}
                </p>
              </div>
            )}

            <nav
              aria-label="Drawer navigation"
              className="flex-1 space-y-1 overflow-y-auto p-3"
            >
              <Link
                to="/"
                onClick={() => setDrawerOpen(false)}
                className={navItemClass('/')}
              >
                <MenuIcon type="home" />
                <span>Home / Explore Events</span>
              </Link>

              {user ? (
                <>
                  <Link
                    to="/account"
                    onClick={() => setDrawerOpen(false)}
                    className={navItemClass('/account')}
                  >
                    <MenuIcon type="account" />
                    <span>Account</span>
                  </Link>

                  {isAdmin ? (
                    <Link
                      to="/admin"
                      onClick={() => setDrawerOpen(false)}
                      className={navItemClass('/admin')}
                    >
                      <MenuIcon type="admin" />
                      <span>Admin Console</span>
                    </Link>
                  ) : (
                    <Link
                      to="/my-bookings"
                      onClick={() => setDrawerOpen(false)}
                      className={navItemClass('/my-bookings')}
                    >
                      <MenuIcon type="bookings" />
                      <span>My Bookings</span>
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setDrawerOpen(false)}
                    className={navItemClass('/login')}
                  >
                    <MenuIcon type="account" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setDrawerOpen(false)}
                    className={navItemClass('/register')}
                  >
                    <MenuIcon type="bookings" />
                    <span>Register</span>
                  </Link>
                </>
              )}

              <Link
                to="/contact"
                onClick={() => setDrawerOpen(false)}
                className={navItemClass('/contact')}
              >
                <MenuIcon type="contact" />
                <span>Contact Us</span>
              </Link>

              <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Appearance
                </p>
                <div
                  role="group"
                  aria-label="Theme selection"
                  className="mt-2 grid grid-cols-3 gap-1.5 px-1"
                >
                  {THEME_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setTheme(m.id)}
                      aria-pressed={theme === m.id}
                      className={`rounded-md py-1.5 text-xs font-semibold transition ${
                        theme === m.id
                          ? 'bg-[#1C2B3A] text-white dark:bg-[#00BCD4] dark:text-[#0B0F17]'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </nav>

            {user && (
              <div className="border-t border-slate-200 p-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={handleDrawerLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-900/50"
                >
                  <MenuIcon type="logout" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
