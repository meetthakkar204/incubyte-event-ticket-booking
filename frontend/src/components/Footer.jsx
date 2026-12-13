import { Link } from 'react-router-dom';

export default function Footer({ user }) {
  return (
    <footer className="mt-14 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F1622]">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <Link to="/" className="inline-flex items-center gap-2">
              <svg
                width="28"
                height="28"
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
              <span className="text-base font-bold tracking-tight text-[#0F172A] dark:text-slate-100">
                Ticket<span className="text-[#00BCD4]">Setu</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              TicketSetu helps you discover events, explore experiences and book
              your tickets with ease.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-slate-700 transition hover:text-[#00BCD4] dark:text-slate-300"
                >
                  Browse Events
                </Link>
              </li>
              {user ? (
                <>
                  <li>
                    <Link
                      to="/account"
                      className="text-slate-700 transition hover:text-[#00BCD4] dark:text-slate-300"
                    >
                      Account
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={user.role === 'admin' ? '/admin' : '/my-bookings'}
                      className="text-slate-700 transition hover:text-[#00BCD4] dark:text-slate-300"
                    >
                      {user.role === 'admin' ? 'Admin Console' : 'My Bookings'}
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link
                      to="/login"
                      className="text-slate-700 transition hover:text-[#00BCD4] dark:text-slate-300"
                    >
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/register"
                      className="text-slate-700 transition hover:text-[#00BCD4] dark:text-slate-300"
                    >
                      Create Account
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link
                  to="/contact"
                  className="text-slate-700 transition hover:text-[#00BCD4] dark:text-slate-300"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Project & Support
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a
                  href="https://github.com/meetthakkar204/incubyte-event-ticket-booking"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-700 transition hover:text-[#00BCD4] dark:text-slate-300"
                >
                  GitHub Repository ↗
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/meetthakkar204/incubyte-event-ticket-booking/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-700 transition hover:text-[#00BCD4] dark:text-slate-300"
                >
                  Report an Issue ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <p>© {new Date().getFullYear()} TicketSetu. All rights reserved.</p>
          <p>Incubyte Event Ticket Booking System</p>
        </div>
      </div>
    </footer>
  );
}
