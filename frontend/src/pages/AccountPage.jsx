import { Link } from 'react-router-dom';

export default function AccountPage({ user }) {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-[#0F172A] dark:text-slate-100">Account</h1>
        <Link
          to="/"
          className="text-sm font-medium text-[#00BCD4] hover:underline"
        >
          ← Back to Events
        </Link>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A26]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A] dark:text-slate-100">{user.name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
          </div>
          <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold uppercase text-[#00BCD4] dark:bg-cyan-950 dark:text-cyan-300">
            {user.role}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-lg bg-[#F8FAFC] p-3.5 dark:bg-[#0B0F17]">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Full Name
            </dt>
            <dd className="mt-1 font-medium text-[#0F172A] dark:text-slate-100">{user.name}</dd>
          </div>

          <div className="rounded-lg bg-[#F8FAFC] p-3.5 dark:bg-[#0B0F17]">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Email Address
            </dt>
            <dd className="mt-1 break-all font-medium text-[#0F172A] dark:text-slate-100">
              {user.email}
            </dd>
          </div>

          <div className="rounded-lg bg-[#F8FAFC] p-3.5 dark:bg-[#0B0F17]">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Phone Number
            </dt>
            <dd className="mt-1 font-medium text-[#0F172A] dark:text-slate-100">
              {user.phone || 'Not provided'}
            </dd>
          </div>

          <div className="rounded-lg bg-[#F8FAFC] p-3.5 dark:bg-[#0B0F17]">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Account Role
            </dt>
            <dd className="mt-1 font-medium capitalize text-[#0F172A] dark:text-slate-100">
              {user.role}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          {user.role === 'admin' ? (
            <Link
              to="/admin"
              className="rounded-lg bg-[#1C2B3A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#2a3f54] dark:bg-[#00BCD4] dark:text-[#0B0F17]"
            >
              Go to Admin Console
            </Link>
          ) : (
            <Link
              to="/my-bookings"
              className="rounded-lg bg-[#1C2B3A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#2a3f54] dark:bg-[#00BCD4] dark:text-[#0B0F17]"
            >
              View My Bookings
            </Link>
          )}
          <Link
            to="/"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition hover:bg-slate-50 dark:border-slate-700 dark:bg-transparent dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Browse Events
          </Link>
        </div>
      </div>
    </div>
  );
}
