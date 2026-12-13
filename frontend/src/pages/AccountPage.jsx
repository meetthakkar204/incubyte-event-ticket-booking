import { Link } from 'react-router-dom';

export default function AccountPage({ user }) {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-[#0F172A] dark:text-slate-100">Account</h1>
        <Link
          to="/"
          className="text-sm font-medium text-[#FF6B00] hover:underline"
        >
          ← Back to Events
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#303038] dark:bg-[#18181F]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#303038]">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">{user.name}</h2>
            <p className="text-sm text-slate-500 dark:text-[#A1A1AA]">{user.email}</p>
          </div>
          <span className="rounded-full bg-[#FF6B00]/15 px-3 py-1 text-xs font-bold uppercase text-[#FF6B00]">
            {user.role}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-[#F8FAFC] p-3.5 dark:bg-[#101014]">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-[#A1A1AA]">
              Full Name
            </dt>
            <dd className="mt-1 font-medium text-[#0F172A] dark:text-white">{user.name}</dd>
          </div>

          <div className="rounded-xl bg-[#F8FAFC] p-3.5 dark:bg-[#101014]">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-[#A1A1AA]">
              Email Address
            </dt>
            <dd className="mt-1 break-all font-medium text-[#0F172A] dark:text-white">
              {user.email}
            </dd>
          </div>

          <div className="rounded-xl bg-[#F8FAFC] p-3.5 dark:bg-[#101014]">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-[#A1A1AA]">
              Phone Number
            </dt>
            <dd className="mt-1 font-medium text-[#0F172A] dark:text-white">
              {user.phone || 'Not provided'}
            </dd>
          </div>

          <div className="rounded-xl bg-[#F8FAFC] p-3.5 dark:bg-[#101014]">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-[#A1A1AA]">
              Account Role
            </dt>
            <dd className="mt-1 font-medium capitalize text-[#0F172A] dark:text-white">
              {user.role}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-4 dark:border-[#303038]">
          {user.role === 'admin' ? (
            <Link
              to="/admin"
              className="rounded-xl bg-[#FF6B00] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#FF8A35]"
            >
              Go to Admin Console
            </Link>
          ) : (
            <Link
              to="/my-bookings"
              className="rounded-xl bg-[#FF6B00] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#FF8A35]"
            >
              View My Bookings
            </Link>
          )}
          <Link
            to="/"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition hover:bg-slate-50 dark:border-[#303038] dark:bg-[#202027] dark:text-white dark:hover:bg-[#303038]"
          >
            Browse Events
          </Link>
        </div>
      </div>
    </div>
  );
}
