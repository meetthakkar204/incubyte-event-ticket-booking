import { Link } from 'react-router-dom';

export default function AccountPage({ user }) {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-[#1C2B3A]">Account</h1>
        <Link
          to="/"
          className="text-sm font-medium text-[#00BCD4] hover:underline"
        >
          ← Back to Events
        </Link>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-[#1C2B3A]">{user.name}</h2>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
          <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold uppercase text-[#00BCD4]">
            {user.role}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-lg bg-[#F8FAFC] p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Full Name
            </dt>
            <dd className="mt-1 font-medium text-[#1C2B3A]">{user.name}</dd>
          </div>

          <div className="rounded-lg bg-[#F8FAFC] p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Email Address
            </dt>
            <dd className="mt-1 break-all font-medium text-[#1C2B3A]">
              {user.email}
            </dd>
          </div>

          <div className="rounded-lg bg-[#F8FAFC] p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Phone Number
            </dt>
            <dd className="mt-1 font-medium text-[#1C2B3A]">
              {user.phone || 'Not provided'}
            </dd>
          </div>

          <div className="rounded-lg bg-[#F8FAFC] p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Account Role
            </dt>
            <dd className="mt-1 font-medium capitalize text-[#1C2B3A]">
              {user.role}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
          {user.role === 'admin' ? (
            <Link
              to="/admin"
              className="rounded-lg bg-[#1C2B3A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#2a3f54]"
            >
              Go to Admin Console
            </Link>
          ) : (
            <Link
              to="/my-bookings"
              className="rounded-lg bg-[#1C2B3A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#2a3f54]"
            >
              View My Bookings
            </Link>
          )}
          <Link
            to="/"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#1C2B3A] transition hover:bg-slate-50"
          >
            Browse Events
          </Link>
        </div>
      </div>
    </div>
  );
}
