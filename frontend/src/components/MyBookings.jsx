import { useState } from 'react';
import { apiRequest } from '../api/client';

export default function MyBookings({ bookings, onCancelled }) {
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  async function handleCancel(bookingId) {
    setFeedback({ type: '', text: '' });
    try {
      await apiRequest(`/api/bookings/${bookingId}/cancel`, {
        method: 'POST',
      });
      setFeedback({ type: 'success', text: 'Booking cancelled successfully.' });
      onCancelled();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">My Bookings</h2>

      {feedback.text && (
        <div
          className={`rounded-md px-4 py-2 text-sm ${
            feedback.type === 'error'
              ? 'bg-red-50 text-red-700'
              : 'bg-green-50 text-green-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {bookings.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
          You have no bookings yet.
        </p>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => {
            const isCancelled = b.status === 'cancelled';
            const isPast = new Date(b.event_datetime) <= new Date();
            const canCancel = !isCancelled && !isPast;

            return (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-900">
                      {b.event_name}
                    </h3>
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-medium uppercase ${
                        isCancelled
                          ? 'bg-red-100 text-red-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {b.event_code} · {b.venue} ·{' '}
                    {new Date(b.event_datetime).toLocaleString()}
                  </p>
                  <p className="text-sm text-slate-700">
                    Tickets: <span className="font-medium">{b.tickets_count}</span>{' '}
                    · Total:{' '}
                    <span className="font-medium">
                      ${Number(b.total_price).toFixed(2)}
                    </span>
                  </p>
                </div>

                {canCancel && (
                  <button
                    type="button"
                    onClick={() => handleCancel(b.id)}
                    className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
                  >
                    Cancel
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
