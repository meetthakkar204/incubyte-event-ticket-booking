import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { INDIA_LOCATIONS, INDIAN_STATES } from '../data/indiaLocations';

export default function HomePage({ events, onSearch, onResetSearch }) {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    name: '',
    state: '',
    city: '',
    category: '',
    startDate: '',
    minPrice: '',
    maxPrice: '',
  });
  const [sortBy, setSortBy] = useState('date_asc');

  const citiesForState = filters.state ? INDIA_LOCATIONS[filters.state] || [] : [];

  function handleFilterChange(e) {
    const { name, value } = e.target;
    if (name === 'state') {
      setFilters((prev) => ({ ...prev, state: value, city: '' }));
    } else {
      setFilters((prev) => ({ ...prev, [name]: value }));
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    onSearch(filters);
  }

  function handleReset() {
    setFilters({
      name: '',
      state: '',
      city: '',
      category: '',
      startDate: '',
      minPrice: '',
      maxPrice: '',
    });
    setSortBy('date_asc');
    onResetSearch();
  }

  const sortedEvents = useMemo(() => {
    const copy = [...events];
    if (sortBy === 'price_asc') {
      copy.sort((a, b) => Number(a.ticket_price) - Number(b.ticket_price));
    } else if (sortBy === 'price_desc') {
      copy.sort((a, b) => Number(b.ticket_price) - Number(a.ticket_price));
    } else if (sortBy === 'seats_desc') {
      copy.sort((a, b) => b.seats_available - a.seats_available);
    } else {
      copy.sort(
        (a, b) => new Date(a.event_datetime) - new Date(b.event_datetime)
      );
    }
    return copy;
  }, [events, sortBy]);

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-[#1C2B3A] p-6 text-white shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Discover Live Events Across India
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Browse concerts, tech summits, comedy nights, and cultural festivals—book
          instantly in ₹.
        </p>

        <form
          onSubmit={handleSearchSubmit}
          className="mt-5 grid grid-cols-1 gap-3 rounded-lg bg-white p-4 text-slate-900 sm:grid-cols-2 lg:grid-cols-4"
        >
          <input
            name="name"
            value={filters.name}
            onChange={handleFilterChange}
            placeholder="Search event name..."
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
          />

          <select
            name="state"
            value={filters.state}
            onChange={handleFilterChange}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
          >
            <option value="">All States & UTs</option>
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            name="city"
            value={filters.city}
            onChange={handleFilterChange}
            disabled={!filters.state}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none disabled:bg-slate-100"
          >
            <option value="">
              {filters.state ? 'All Cities' : 'Select State First'}
            </option>
            {citiesForState.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <input
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
            placeholder="Category (e.g. Music, Technology)"
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
          />

          <div className="flex gap-2">
            <input
              name="minPrice"
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={handleFilterChange}
              placeholder="Min ₹"
              className="w-1/2 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
            />
            <input
              name="maxPrice"
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={handleFilterChange}
              placeholder="Max ₹"
              className="w-1/2 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
            />
          </div>

          <input
            name="startDate"
            type="date"
            value={filters.startDate}
            onChange={handleFilterChange}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
          />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort By"
            className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
          >
            <option value="date_asc">Sort: Soonest Date</option>
            <option value="price_asc">Sort: Price Low to High</option>
            <option value="price_desc">Sort: Price High to Low</option>
            <option value="seats_desc">Sort: Most Seats Available</option>
          </select>

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 rounded-md bg-[#00BCD4] px-4 py-2 text-sm font-semibold text-white hover:bg-[#00acc1]"
            >
              Search
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-[#1C2B3A] hover:bg-slate-200"
            >
              Reset
            </button>
          </div>
        </form>
      </section>

      {sortedEvents.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No upcoming events match your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {sortedEvents.map((ev) => {
            const isPast = new Date(ev.event_datetime) <= new Date();
            const isSoldOut = ev.seats_available <= 0;
            const disabled = isPast || isSoldOut;
            const pct =
              ev.total_seats > 0
                ? Math.round((ev.seats_available / ev.total_seats) * 100)
                : 0;

            return (
              <div
                key={ev.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
                      {ev.event_code}
                    </span>
                    <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-xs font-semibold text-[#00BCD4]">
                      {ev.category}
                    </span>
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-[#1C2B3A]">
                    {ev.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{ev.venue}</p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {new Date(ev.event_datetime).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>

                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-xs">
                      <span
                        className={
                          isSoldOut
                            ? 'font-semibold text-red-600'
                            : 'text-slate-600'
                        }
                      >
                        {isSoldOut
                          ? 'Sold Out'
                          : `${ev.seats_available} / ${ev.total_seats} seats left`}
                      </span>
                      <span className="text-slate-400">{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          isSoldOut ? 'bg-red-500' : 'bg-[#4CAF50]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-lg font-bold text-[#1C2B3A]">
                    ₹{Number(ev.ticket_price).toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      navigate(`/events/${ev.id}/book`, {
                        state: { event: ev },
                      })
                    }
                    className="rounded-md bg-[#1C2B3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2a3f54] disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    {isPast
                      ? 'Event Started'
                      : isSoldOut
                        ? 'Sold Out'
                        : 'Select Tickets'}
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
