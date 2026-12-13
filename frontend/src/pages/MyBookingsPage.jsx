import { useState } from 'react';
import { apiRequest } from '../api/client';
import ConfirmationModal from '../components/ConfirmationModal';

export default function MyBookingsPage({ bookings, onCancelled }) {
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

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
        text: 'Booking cancelled.',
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
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-[#0F172A] dark:text-slate-100">My Bookings</h1>

      {feedback.text && (
        <div
          className={`rounded-lg px-4 py-2 text-sm ${
            feedback.type === 'error'
              ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300'
              : 'bg-emerald-50 text-[#4CAF50] dark:bg-emerald-950/40 dark:text-emerald-300'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#131A26] dark:text-slate-400">
          You have no bookings yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {bookings.map((b) => {
            const isCancelled = b.status === 'cancelled';
            const isPast = new Date(b.event_datetime) <= new Date();
            const canCancel = !isCancelled && !isPast;

            return (
              <div
                key={b.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A26]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      Booking #{b.id} · {b.event_code}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                        isCancelled
                          ? 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                          : 'bg-emerald-100 text-[#4CAF50] dark:bg-emerald-950/50 dark:text-emerald-300'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <h2 className="mt-2 text-lg font-bold text-[#0F172A] dark:text-slate-100">
                    {b.event_name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{b.venue}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {new Date(b.event_datetime).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-dashed border-slate-200 pt-3 dark:border-slate-800">
                  <div className="text-sm text-slate-700 dark:text-slate-300">
                    <span className="font-semibold">{b.tickets_count}</span>{' '}
                    ticket(s) ·{' '}
                    <span className="font-bold text-[#0F172A] dark:text-slate-100">
                      ₹{Number(b.total_price).toLocaleString('en-IN')}
                    </span>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(b)}
                      className="rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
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
              <span className="font-mono text-xs font-semibold text-[#1C2B3A]">
                #{cancelTarget.id}
              </span>{' '}
              for{' '}
              <span className="font-semibold text-[#1C2B3A]">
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
