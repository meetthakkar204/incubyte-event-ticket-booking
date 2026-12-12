import { useState } from 'react';
import { apiRequest } from '../api/client';

export default function EventsDashboard({
  events,
  user,
  onSearch,
  onResetSearch,
  onBooked,
}) {
  const [filters, setFilters] = useState({
    name: '',
    venue: '',
    category: '',
    startDate: '',
    endDate: '',
    minPrice: '',
    maxPrice: '',
  });
  const [ticketCounts, setTicketCounts] = useState({});
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  function handleFilterChange(e) {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    onSearch(filters);
  }

  function handleReset() {
    setFilters({
      name: '',
      venue: '',
      category: '',
      startDate: '',
      endDate: '',
      minPrice: '',
      maxPrice: '',
    });
    onResetSearch();
  }

  async function handleBook(eventId) {
    setFeedback({ type: '', text: '' });
    if (!user) {
      setFeedback({ type: 'error', text: 'Please log in to book tickets.' });
      return;
    }

    const tickets = Number(ticketCounts[eventId] || 1);
    try {
      await apiRequest(`/api/events/${eventId}/book`, {
        method: 'POST',
        body: JSON.stringify({ tickets }),
      });
      setFeedback({
        type: 'success',
        text: `Booked ${tickets} ticket(s) successfully!`,
      });
      onBooked();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSearchSubmit}
        className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
      >
        <h2 className="mb-3 text-base font-semibold text-slate-800">
          Search & Filter Events
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            name="name"
            value={filters.name}
            onChange={handleFilterChange}
            placeholder="Event name"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
          />
          <input
            name="venue"
            value={filters.venue}
            onChange={handleFilterChange}
            placeholder="Venue"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
          />
          <input
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
            placeholder="Category"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
          />
          <div className="flex gap-2">
            <input
              name="minPrice"
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={handleFilterChange}
              placeholder="Min $"
              className="w-1/2 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            />
            <input
              name="maxPrice"
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={handleFilterChange}
              placeholder="Max $"
              className="w-1/2 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
            />
          </div>
          <input
            name="startDate"
            type="date"
            value={filters.startDate}
            onChange={handleFilterChange}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
          />
          <input
            name="endDate"
            type="date"
            value={filters.endDate}
            onChange={handleFilterChange}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
          />
          <div className="flex gap-2 sm:col-span-2">
            <button
              type="submit"
              className="rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Search
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-md bg-slate-100 px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200"
            >
              Reset
            </button>
          </div>
        </div>
      </form>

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

      {events.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
          No events found.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {events.map((ev) => {
            const isPast = new Date(ev.event_datetime) <= new Date();
            const isSoldOut = ev.seats_available <= 0;
            const disabled = isPast || isSoldOut;

            return (
              <div
                key={ev.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900">
                      {ev.name}
                    </h3>
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                      {ev.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Code: {ev.event_code} · {ev.venue}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {new Date(ev.event_datetime).toLocaleString()}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-800">
                      ${Number(ev.ticket_price).toFixed(2)}
                    </span>
                    <span
                      className={
                        isSoldOut ? 'text-red-600 font-medium' : 'text-slate-600'
                      }
                    >
                      {isSoldOut
                        ? 'Sold Out'
                        : `${ev.seats_available} / ${ev.total_seats} seats left`}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                  <input
                    type="number"
                    min="1"
                    max={Math.max(1, ev.seats_available)}
                    disabled={disabled}
                    value={ticketCounts[ev.id] || 1}
                    onChange={(e) =>
                      setTicketCounts((prev) => ({
                        ...prev,
                        [ev.id]: e.target.value,
                      }))
                    }
                    className="w-20 rounded-md border border-slate-300 px-2 py-1 text-sm disabled:bg-slate-100"
                  />
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleBook(ev.id)}
                    className="flex-1 rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    {isPast ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
