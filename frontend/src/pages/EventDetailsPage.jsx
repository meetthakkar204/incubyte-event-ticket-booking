import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import EventCover from '../components/EventCover';

const MIN_SEATS = 1;
const MAX_SEATS_PER_BOOKING = 10;

export default function EventDetailsPage({ events = [], user }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [event, setEvent] = useState(
    () =>
      location.state?.event ||
      events.find((e) => String(e.id) === String(id)) ||
      null
  );
  const [loading, setLoading] = useState(!event);
  const [notFound, setNotFound] = useState(false);
  const [tickets, setTickets] = useState(MIN_SEATS);
  const [limitNotice, setLimitNotice] = useState('');

  useEffect(() => {
    if (!event && events.length > 0) {
      const found = events.find((e) => String(e.id) === String(id));
      if (found) {
        setEvent(found);
        setLoading(false);
        setNotFound(false);
      }
    }
  }, [events, event, id]);

  useEffect(() => {
    let active = true;
    if (event && String(event.id) === String(id)) return undefined;

    setLoading(true);
    setNotFound(false);

    apiRequest(`/api/events/${id}`)
      .then((data) => {
        if (!active) return;
        if (data.event) {
          setEvent(data.event);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, event]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-[#131A26] dark:text-slate-400">
        Loading event details...
      </div>
    );
  }

  if (notFound || !event) {
    return (
      <div className="mx-auto max-w-md py-10 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-[#131A26]">
          <p className="text-xs font-bold uppercase tracking-widest text-[#00BCD4]">
            404
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[#0F172A] dark:text-slate-100">
            Event Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            This event may have been removed or the link is incorrect.
          </p>
          <Link
            to="/"
            className="mt-6 inline-block rounded-lg bg-[#1C2B3A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#273B4F] dark:bg-[#00BCD4] dark:text-[#0B0F17]"
          >
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  const isPast = new Date(event.event_datetime) <= new Date();
  const isSoldOut = event.seats_available <= 0;
  const maxAllowed = Math.max(
    MIN_SEATS,
    Math.min(MAX_SEATS_PER_BOOKING, event.seats_available)
  );
  const unitPrice = Number(event.ticket_price);
  const totalPrice = unitPrice * tickets;

  function handleDecrease() {
    setLimitNotice('');
    setTickets((t) => Math.max(MIN_SEATS, t - 1));
  }

  function handleIncrease() {
    const next = Math.min(maxAllowed, tickets + 1);
    setTickets(next);
    if (next >= maxAllowed) {
      if (event.seats_available <= MAX_SEATS_PER_BOOKING) {
        setLimitNotice(
          `Only ${event.seats_available} seats available for this event.`
        );
      } else {
        setLimitNotice(
          `Maximum ${MAX_SEATS_PER_BOOKING} seats allowed per booking.`
        );
      }
    } else {
      setLimitNotice('');
    }
  }

  function handleBookTickets() {
    if (!user) {
      navigate(
        `/login?redirect=${encodeURIComponent(`/events/${event.id}/book`)}&tickets=${tickets}`
      );
      return;
    }
    navigate(`/events/${event.id}/book?tickets=${tickets}`, {
      state: { event },
    });
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        to="/"
        className="inline-flex items-center text-sm font-medium text-[#0F172A] hover:text-[#0891B2] dark:text-slate-300 dark:hover:text-cyan-300"
      >
        ← Back to Explore Events
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column: Cover, Event Info, Schedule & Policies */}
        <div className="space-y-6 lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#131A26]">
            <EventCover event={event} variant="hero" />

            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {event.event_code}
                </span>
                <span className="rounded-full bg-cyan-50 px-3 py-0.5 text-xs font-semibold text-[#0891B2] dark:bg-cyan-950 dark:text-cyan-300">
                  {event.category}
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-bold text-[#0F172A] dark:text-slate-100 sm:text-3xl">
                {event.name}
              </h1>

              <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-[#F7F8FA] p-4 text-sm dark:bg-[#0B0F17] sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Date & Start Time
                  </p>
                  <p className="mt-1 font-medium text-[#0F172A] dark:text-slate-100">
                    {new Date(event.event_datetime).toLocaleString('en-IN', {
                      dateStyle: 'full',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Venue & City
                  </p>
                  <p className="mt-1 font-medium text-[#0F172A] dark:text-slate-100">
                    {event.venue}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A26] sm:p-6">
            <h2 className="text-lg font-bold text-[#0F172A] dark:text-slate-100">
              Event & Booking Information
            </h2>
            {event.description && (
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {event.description}
              </p>
            )}
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>
                • <strong className="text-[#0F172A] dark:text-slate-100">Venue:</strong>{' '}
                {event.venue}
              </li>
              <li>
                • <strong className="text-[#0F172A] dark:text-slate-100">Booking Limit:</strong>{' '}
                Up to 10 tickets per booking while seats remain available.
              </li>
              <li>
                • <strong className="text-[#0F172A] dark:text-slate-100">Cancellation Policy:</strong>{' '}
                Confirmed bookings can be cancelled from My Bookings at any time
                before the event starts, automatically restoring seats.
              </li>
            </ul>
          </div>
        </div>

        {/* Right column: Booking Panel */}
        <aside className="lg:col-span-1">
          <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A26] sm:p-6">
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Ticket Price
                </p>
                <p className="mt-0.5 text-2xl font-bold text-[#0F172A] dark:text-slate-100">
                  ₹{unitPrice.toLocaleString('en-IN')}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  isSoldOut
                    ? 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                }`}
              >
                {isSoldOut
                  ? 'Sold Out'
                  : `${event.seats_available} / ${event.total_seats} seats available`}
              </span>
            </div>

            <div className="mt-5">
              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                No. of Seats
              </span>
              <p className="mt-0.5 text-xs text-slate-400">
                Min 1 · Max {Math.min(MAX_SEATS_PER_BOOKING, event.seats_available || MAX_SEATS_PER_BOOKING)} per booking
              </p>

              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Decrease seats"
                  disabled={tickets <= MIN_SEATS || isPast || isSoldOut}
                  onClick={handleDecrease}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 text-lg font-bold text-[#0F172A] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  -
                </button>
                <span className="w-10 text-center text-lg font-bold text-[#0F172A] dark:text-slate-100">
                  {tickets}
                </span>
                <button
                  type="button"
                  aria-label="Increase seats"
                  disabled={tickets >= maxAllowed || isPast || isSoldOut}
                  onClick={handleIncrease}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 text-lg font-bold text-[#0F172A] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  +
                </button>
              </div>

              {limitNotice && !isSoldOut && !isPast && (
                <p className="mt-2 text-xs font-medium text-amber-700 dark:text-amber-300">
                  {limitNotice}
                </p>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between rounded-xl bg-[#F7F8FA] px-4 py-3 dark:bg-[#0B0F17]">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                ₹{unitPrice.toLocaleString('en-IN')} × {tickets}
              </span>
              <span className="text-xl font-bold text-[#0F172A] dark:text-slate-100">
                ₹{totalPrice.toLocaleString('en-IN')}
              </span>
            </div>

            <button
              type="button"
              disabled={isPast || isSoldOut}
              onClick={handleBookTickets}
              className="mt-5 w-full rounded-xl bg-[#00BCD4] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#00acc1] disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
            >
              {isPast
                ? 'Event Already Started'
                : isSoldOut
                  ? 'Sold Out'
                  : 'Book Tickets'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
