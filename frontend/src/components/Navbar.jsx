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
    const order = ['dark', 'light', 'system'];
    const idx = order.indexOf(theme);
    setTheme(order[(idx + 1) % order.length]);
  }

  const navItemClass = (path) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-[#FF6B00] text-white shadow-sm'
        : 'text-slate-800 hover:bg-slate-100 dark:text-white dark:hover:bg-[#202027]'
    }`;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-[#303038] dark:bg-[#101014]/95">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-4">
          <Link to={brandTarget} className="flex shrink-0 items-center gap-2.5">
            <svg
              width="34"
              height="34"
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="36" height="36" rx="10" fill="#18181F" />
              <rect x="0.5" y="0.5" width="35" height="35" rx="9.5" stroke="#303038" />
              <path
                d="M8 12C8 10.8954 8.89543 10 10 10H26C27.1046 10 28 10.8954 28 12V15.5C26.6193 15.5 25.5 16.6193 25.5 18C25.5 19.3807 26.6193 20.5 28 20.5V24C28 25.1046 27.1046 26 26 26H10C8.89543 26 8 25.1046 8 24V20.5C9.38071 20.5 10.5 19.3807 10.5 18C10.5 16.6193 9.38071 15.5 8 15.5V12Z"
                stroke="#FF6B00"
                strokeWidth="2"
              />
              <path
                d="M15 15H21M18 15V21"
                stroke="#FF8A35"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
            <span className="text-lg font-extrabold tracking-tight text-[#0F172A] whitespace-nowrap dark:text-white">
              Ticket<span className="text-[#FF6B00]">Setu</span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {!user && (
              <>
                <Link
                  to="/login"
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition sm:px-3 sm:text-sm ${
                    isAuthPage && location.pathname === '/login'
                      ? 'bg-slate-100 text-[#0F172A] dark:bg-[#202027] dark:text-white'
                      : 'text-[#0F172A] hover:bg-slate-100 dark:text-[#A1A1AA] dark:hover:bg-[#202027] dark:hover:text-white'
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-[#FF6B00] px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap transition hover:bg-[#FF8A35] sm:px-3.5 sm:text-sm"
                >
                  Register
                </Link>
              </>
            )}

            {user && (
              <span className="hidden items-center gap-2 pr-1 text-sm text-slate-600 dark:text-[#A1A1AA] sm:inline-flex">
                <span className="max-w-[140px] truncate font-medium text-[#0F172A] dark:text-white">
                  {user.name}
                </span>
                <span className="rounded-md bg-[#FF6B00]/15 px-2 py-0.5 text-[11px] font-bold uppercase text-[#FF6B00]">
                  {user.role}
                </span>
              </span>
            )}

            <button
              type="button"
              onClick={cycleTheme}
              aria-label={`Theme: ${theme}. Click to switch`}
              title={`Theme: ${theme}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-[#0F172A] transition hover:bg-slate-100 dark:border-[#303038] dark:bg-[#18181F] dark:text-[#A1A1AA] dark:hover:bg-[#202027] dark:hover:text-white"
            >
              <span className="hidden capitalize sm:inline">{theme}</span>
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] transition hover:bg-slate-100 dark:border-[#303038] dark:bg-[#18181F] dark:text-white dark:hover:bg-[#202027]"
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
            className="fixed inset-0 bg-black/70 backdrop-blur-[2px] transition-opacity"
          />

          <aside
            id="app-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Application navigation"
            className="fixed inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl dark:border-l dark:border-[#303038] dark:bg-[#18181F]"
          >
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-[#303038] sm:h-16">
              <span className="text-base font-bold text-[#0F172A] dark:text-white">
                Ticket<span className="text-[#FF6B00]">Setu</span> Menu
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] transition hover:bg-slate-100 dark:border-[#303038] dark:text-white dark:hover:bg-[#202027]"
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
              <div className="border-b border-slate-100 bg-[#F7F8FA] px-4 py-3.5 dark:border-[#303038] dark:bg-[#101014]">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-bold text-[#0F172A] dark:text-white">
                    {user.name}
                  </p>
                  <span className="rounded bg-[#FF6B00]/15 px-2 py-0.5 text-[11px] font-bold uppercase text-[#FF6B00]">
                    {user.role}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-[#A1A1AA]">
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

              <div className="mt-4 border-t border-slate-100 pt-4 dark:border-[#303038]">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#A1A1AA]">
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
                      className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                        theme === m.id
                          ? 'bg-[#FF6B00] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#202027] dark:text-[#A1A1AA] dark:hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </nav>

            {user && (
              <div className="border-t border-slate-200 p-3 dark:border-[#303038]">
                <button
                  type="button"
                  onClick={handleDrawerLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3 py-2.5 text-sm font-semibold text-[#EF4444] transition hover:bg-[#EF4444]/20"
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
