import { useMemo, useState } from 'react';
import { apiRequest } from '../api/client';
import ConfirmationModal from '../components/ConfirmationModal';

export default function MyBookingsPage({ bookings, onCancelled }) {
  const [filterTab, setFilterTab] = useState('all'); // all | upcoming | past | cancelled
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const filteredBookings = useMemo(() => {
    const now = new Date();
    return bookings.filter((b) => {
      const isCancelled = b.status === 'cancelled';
      const isPast = new Date(b.event_datetime) <= now;
      if (filterTab === 'upcoming') return !isCancelled && !isPast;
      if (filterTab === 'past') return !isCancelled && isPast;
      if (filterTab === 'cancelled') return isCancelled;
      return true;
    });
  }, [bookings, filterTab]);

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setFeedback({ type: '', text: '' });
    setCancelling(true);
    try {
      await apiRequest(`/api/bookings/${cancelTarget.id}/cancel`, {
        method: 'POST',
      });
      setFeedback({
        type: 'success',
        text: 'Booking cancelled and seats restored.',
      });
      setCancelTarget(null);
      onCancelled();
    } catch (err) {
      setCancelTarget(null);
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">
          My Bookings
        </h1>

        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-[#303038] dark:bg-[#18181F]">
          {[
            { id: 'all', label: 'All' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'past', label: 'Past' },
            { id: 'cancelled', label: 'Cancelled' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilterTab(t.id)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                filterTab === t.id
                  ? 'bg-[#FF6B00] text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-[#A1A1AA] dark:hover:bg-[#202027] dark:hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {feedback.text && (
        <div
          className={`rounded-xl px-4 py-2.5 text-sm ${
            feedback.type === 'error'
              ? 'border border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444]'
              : 'border border-[#22C55E]/30 bg-[#22C55E]/10 text-[#22C55E]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-[#303038] dark:bg-[#18181F] dark:text-[#A1A1AA]">
          No bookings found in this view.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredBookings.map((b) => {
            const isCancelled = b.status === 'cancelled';
            const isPast = new Date(b.event_datetime) <= new Date();
            const canCancel = !isCancelled && !isPast;

            return (
              <div
                key={b.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#303038] dark:bg-[#202027]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-slate-500 dark:text-[#A1A1AA]">
                      Booking #{b.id} · {b.event_code}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                        isCancelled
                          ? 'bg-[#EF4444]/15 text-[#EF4444]'
                          : 'bg-[#22C55E]/15 text-[#22C55E]'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <h2 className="mt-2 text-lg font-bold text-[#0F172A] dark:text-white">
                    {b.event_name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-[#A1A1AA]">
                    {b.venue}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-[#A1A1AA]">
                    {new Date(b.event_datetime).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-dashed border-slate-200 pt-3 dark:border-[#303038]">
                  <div className="text-sm text-slate-700 dark:text-[#A1A1AA]">
                    <span className="font-semibold text-[#0F172A] dark:text-white">
                      {b.tickets_count}
                    </span>{' '}
                    ticket(s) ·{' '}
                    <span className="font-bold text-[#0F172A] dark:text-white">
                      ₹{Number(b.total_price).toLocaleString('en-IN')}
                    </span>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(b)}
                      className="rounded-xl bg-[#EF4444] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-600"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmationModal
        isOpen={Boolean(cancelTarget)}
        title="Cancel Booking"
        message={
          cancelTarget && (
            <p>
              Are you sure you want to cancel your booking{' '}
              <span className="font-mono text-xs font-semibold text-[#0F172A] dark:text-white">
                #{cancelTarget.id}
              </span>{' '}
              for{' '}
              <span className="font-semibold text-[#0F172A] dark:text-white">
                {cancelTarget.event_name}
              </span>{' '}
              ({cancelTarget.tickets_count}{' '}
              {cancelTarget.tickets_count === 1 ? 'ticket' : 'tickets'} · ₹
              {Number(cancelTarget.total_price).toLocaleString('en-IN')})?
            </p>
          )
        }
        confirmLabel="Cancel Booking"
        cancelLabel="Keep Booking"
        variant="danger"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => {
          if (!cancelling) setCancelTarget(null);
        }}
      />
    </div>
  );
}
