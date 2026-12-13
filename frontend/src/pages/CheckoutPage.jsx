import { useEffect, useState } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { apiRequest } from '../api/client';
import ConfirmationModal from '../components/ConfirmationModal';

export default function CheckoutPage({ events, user, onBooked }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialTickets = Math.max(
    1,
    Number(searchParams.get('tickets')) || 1
  );

  const [event, setEvent] = useState(
    () =>
      location.state?.event ||
      events.find((e) => String(e.id) === String(id)) ||
      null
  );
  const [tickets, setTickets] = useState(initialTickets);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    if (!event && events.length > 0) {
      const found = events.find((e) => String(e.id) === String(id));
      if (found) setEvent(found);
    }
  }, [events, event, id]);

  useEffect(() => {
    if (!event) {
      apiRequest('/api/events')
        .then((data) => {
          const found = (data.events || []).find(
            (e) => String(e.id) === String(id)
          );
          if (found) setEvent(found);
        })
        .catch(() => {});
    }
  }, [event, id]);

  if (!event) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <p className="text-sm text-slate-600">Loading event details...</p>
        <Link
          to="/"
          className="mt-3 inline-block text-sm font-medium text-[#00BCD4] hover:underline"
        >
          Back to Events
        </Link>
      </div>
    );
  }

  const isPast = new Date(event.event_datetime) <= new Date();
  const isSoldOut = event.seats_available <= 0;
  const maxTickets = Math.max(1, event.seats_available);
  const unitPrice = Number(event.ticket_price);
  const totalPrice = unitPrice * tickets;

  function handleRequestBooking() {
    setError('');

    if (!user) {
      navigate(
        `/login?redirect=${encodeURIComponent(`/events/${id}/book`)}&tickets=${tickets}`
      );
      return;
    }

    setShowConfirmModal(true);
  }

  async function handleConfirmBooking() {
    setError('');
    setLoading(true);
    try {
      await apiRequest(`/api/events/${id}/book`, {
        method: 'POST',
        body: JSON.stringify({ tickets }),
      });
      setShowConfirmModal(false);
      setConfirmed(true);
      onBooked();
      setTimeout(() => {
        navigate('/my-bookings');
      }, 900);
    } catch (err) {
      setShowConfirmModal(false);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        to="/"
        className="inline-flex items-center text-sm font-medium text-[#1C2B3A] hover:text-[#00BCD4]"
      >
        ← Back to Events
      </Link>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
            {event.event_code}
          </span>
          <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-xs font-semibold text-[#00BCD4]">
            {event.category}
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-[#1C2B3A]">
          {event.name}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{event.venue}</p>
        <p className="mt-1 text-sm text-slate-500">
          {new Date(event.event_datetime).toLocaleString('en-IN', {
            dateStyle: 'full',
            timeStyle: 'short',
          })}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-4 rounded-lg bg-[#F8FAFC] p-4 text-sm">
          <div>
            <p className="text-slate-500">Price per Ticket</p>
            <p className="text-lg font-bold text-[#1C2B3A]">
              ₹{unitPrice.toLocaleString('en-IN')}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Seats Remaining</p>
            <p className="text-lg font-bold text-[#4CAF50]">
              {event.seats_available}
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        {confirmed && (
          <div className="mt-4 rounded-md bg-emerald-50 px-4 py-2 text-sm font-medium text-[#4CAF50]">
            Booking confirmed! Redirecting to My Bookings...
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Select Quantity
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <button
                type="button"
                disabled={tickets <= 1 || isPast || isSoldOut}
                onClick={() => setTickets((t) => Math.max(1, t - 1))}
                className="h-9 w-9 rounded-md border border-slate-300 text-lg font-bold text-[#1C2B3A] hover:bg-slate-100 disabled:opacity-40"
              >
                -
              </button>
              <span className="w-10 text-center text-base font-bold text-[#1C2B3A]">
                {tickets}
              </span>
              <button
                type="button"
                disabled={tickets >= maxTickets || isPast || isSoldOut}
                onClick={() => setTickets((t) => Math.min(maxTickets, t + 1))}
                className="h-9 w-9 rounded-md border border-slate-300 text-lg font-bold text-[#1C2B3A] hover:bg-slate-100 disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>

          <div className="text-right">
            <p className="text-xs text-slate-500">
              ₹{unitPrice.toLocaleString('en-IN')} × {tickets}
            </p>
            <p className="text-2xl font-bold text-[#1C2B3A]">
              ₹{totalPrice.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={loading || isPast || isSoldOut || confirmed}
          onClick={handleRequestBooking}
          className="mt-6 w-full rounded-lg bg-[#00BCD4] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#00acc1] disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isPast
            ? 'Event Already Started'
            : isSoldOut
              ? 'Sold Out'
              : loading
                ? 'Confirming...'
                : user
                  ? 'Confirm Booking'
                  : 'Sign In to Confirm Booking'}
        </button>
      </div>

      <ConfirmationModal
        isOpen={showConfirmModal}
        title="Confirm Booking"
        message={
          <div className="space-y-1.5">
            <p>
              Book{' '}
              <span className="font-semibold text-[#1C2B3A]">
                {tickets} {tickets === 1 ? 'ticket' : 'tickets'}
              </span>{' '}
              for{' '}
              <span className="font-semibold text-[#1C2B3A]">{event.name}</span>
              ?
            </p>
            <p className="text-base font-bold text-[#1C2B3A]">
              Total: ₹{totalPrice.toLocaleString('en-IN')}
            </p>
          </div>
        }
        confirmLabel="Confirm Booking"
        variant="success"
        loading={loading}
        onConfirm={handleConfirmBooking}
        onCancel={() => {
          if (!loading) setShowConfirmModal(false);
        }}
      />
    </div>
  );
}
