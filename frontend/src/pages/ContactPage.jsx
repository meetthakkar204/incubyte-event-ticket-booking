import { Link } from 'react-router-dom';

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-[#0F172A] dark:text-slate-100">Contact Us</h1>
        <Link
          to="/"
          className="text-sm font-medium text-[#00BCD4] hover:underline"
        >
          ← Back to Events
        </Link>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A26]">
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          TicketSetu is an open-source Event Ticket Booking System built for the
          Incubyte engineering assessment.
        </p>

        <div className="space-y-3 rounded-lg bg-[#F8FAFC] p-4 text-sm dark:bg-[#0B0F17]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Source Code & Issue Tracker
            </p>
            <a
              href="https://github.com/meetthakkar204/incubyte-event-ticket-booking"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block break-all font-medium text-[#00BCD4] hover:underline"
            >
              github.com/meetthakkar204/incubyte-event-ticket-booking ↗
            </a>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Report Bugs or Feature Feedback
            </p>
            <a
              href="https://github.com/meetthakkar204/incubyte-event-ticket-booking/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block font-medium text-[#00BCD4] hover:underline"
            >
              Open a GitHub Issue ↗
            </a>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
          Need to review or cancel an upcoming ticket? Visit{' '}
          <Link
            to="/my-bookings"
            className="font-semibold text-[#0F172A] underline hover:text-[#00BCD4] dark:text-slate-100"
          >
            My Bookings
          </Link>{' '}
          after signing in.
        </div>
      </div>
    </div>
  );
}
