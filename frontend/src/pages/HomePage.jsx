import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { INDIA_LOCATIONS, INDIAN_STATES } from '../data/indiaLocations';

const INITIAL_FILTERS = {
  q: '',
  state: '',
  city: '',
  category: '',
  startDate: '',
  minPrice: '',
  maxPrice: '',
};

export default function HomePage({
  events,
  allEvents = [],
  loading = false,
  error = '',
  onSearch,
  onResetSearch,
}) {
  const navigate = useNavigate();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('date_asc');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const citiesForState = filters.state ? INDIA_LOCATIONS[filters.state] || [] : [];

  const categorySummary = useMemo(() => {
    const source = allEvents.length > 0 ? allEvents : events;
    const counts = new Map();
    for (const ev of source) {
      if (!ev.category) continue;
      counts.set(ev.category, (counts.get(ev.category) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [allEvents, events]);

  function hasAnyFilter(nextFilters) {
    return Object.values(nextFilters).some((v) => String(v).trim() !== '');
  }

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
    if (!hasAnyFilter(filters)) {
      onResetSearch();
      return;
    }
    onSearch(filters);
  }

  function handleClearQuery() {
    const next = { ...filters, q: '' };
    setFilters(next);
    if (!hasAnyFilter(next)) {
      onResetSearch();
    } else {
      onSearch(next);
    }
  }

  function handleSelectCategory(cat) {
    const nextCategory = filters.category === cat ? '' : cat;
    const next = { ...filters, category: nextCategory };
    setFilters(next);
    if (!hasAnyFilter(next)) {
      onResetSearch();
    } else {
      onSearch(next);
    }
  }

  function handleClearCategory() {
    const next = { ...filters, category: '' };
    setFilters(next);
    if (!hasAnyFilter(next)) {
      onResetSearch();
    } else {
      onSearch(next);
    }
  }

  function handleResetAll() {
    setFilters(INITIAL_FILTERS);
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

  const activeFiltersList = useMemo(() => {
    const items = [];
    if (filters.q) items.push(`Search: "${filters.q}"`);
    if (filters.category) items.push(`Category: ${filters.category}`);
    if (filters.state) items.push(`State: ${filters.state}`);
    if (filters.city) items.push(`City: ${filters.city}`);
    if (filters.minPrice) items.push(`Min ₹${filters.minPrice}`);
    if (filters.maxPrice) items.push(`Max ₹${filters.maxPrice}`);
    if (filters.startDate) items.push(`From ${filters.startDate}`);
    return items;
  }, [filters]);

  return (
    <div className="space-y-8">
      {/* Hero & Main Search */}
      <section className="rounded-2xl bg-[#1C2B3A] p-5 text-white shadow-sm sm:p-8">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
            Find Your Next Experience
          </h1>
          <p className="mt-2 text-sm text-slate-300 sm:text-base">
            Discover events, book your seats, and make unforgettable memories.
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="mt-6 space-y-3">
          <div className="flex flex-col gap-2 rounded-xl bg-white p-2 text-slate-900 shadow-sm sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <input
                name="q"
                type="text"
                aria-label="Search events"
                value={filters.q}
                onChange={handleFilterChange}
                placeholder="Search by event name, venue, or category..."
                className="w-full rounded-lg border border-transparent px-3 py-2.5 pr-9 text-sm text-[#1C2B3A] placeholder:text-slate-400 focus:border-[#00BCD4] focus:outline-none"
              />
              {filters.q && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={handleClearQuery}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-xs font-semibold text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              type="submit"
              className="rounded-lg bg-[#00BCD4] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#00acc1]"
            >
              Search
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              aria-expanded={showAdvanced}
              onClick={() => setShowAdvanced((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800/60 px-3.5 py-1.5 text-xs font-semibold text-slate-100 transition hover:border-[#00BCD4] hover:text-white"
            >
              <span>Advanced Filters</span>
              <span aria-hidden="true">{showAdvanced ? '▲' : '▼'}</span>
            </button>

            {activeFiltersList.length > 0 && (
              <button
                type="button"
                onClick={handleResetAll}
                className="text-xs font-medium text-[#00BCD4] hover:underline"
              >
                Reset all filters
              </button>
            )}
          </div>

          {showAdvanced && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label
                    htmlFor="filter-state"
                    className="mb-1 block text-xs font-semibold text-slate-600"
                  >
                    State
                  </label>
                  <select
                    id="filter-state"
                    name="state"
                    value={filters.state}
                    onChange={handleFilterChange}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                  >
                    <option value="">All States & UTs</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="filter-city"
                    className="mb-1 block text-xs font-semibold text-slate-600"
                  >
                    City
                  </label>
                  <select
                    id="filter-city"
                    name="city"
                    value={filters.city}
                    onChange={handleFilterChange}
                    disabled={!filters.state}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none disabled:bg-slate-100"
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
                </div>

                <div>
                  <label
                    htmlFor="filter-category"
                    className="mb-1 block text-xs font-semibold text-slate-600"
                  >
                    Category
                  </label>
                  <select
                    id="filter-category"
                    name="category"
                    value={filters.category}
                    onChange={handleFilterChange}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                  >
                    <option value="">All Categories</option>
                    {categorySummary.map(([cat]) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="filter-date"
                    className="mb-1 block text-xs font-semibold text-slate-600"
                  >
                    Event Date (From)
                  </label>
                  <input
                    id="filter-date"
                    name="startDate"
                    type="date"
                    value={filters.startDate}
                    onChange={handleFilterChange}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="filter-min-price"
                    className="mb-1 block text-xs font-semibold text-slate-600"
                  >
                    Min Price (₹)
                  </label>
                  <input
                    id="filter-min-price"
                    name="minPrice"
                    type="number"
                    min="0"
                    value={filters.minPrice}
                    onChange={handleFilterChange}
                    placeholder="Min ₹"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="filter-max-price"
                    className="mb-1 block text-xs font-semibold text-slate-600"
                  >
                    Max Price (₹)
                  </label>
                  <input
                    id="filter-max-price"
                    name="maxPrice"
                    type="number"
                    min="0"
                    value={filters.maxPrice}
                    onChange={handleFilterChange}
                    placeholder="Max ₹"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="filter-sort"
                    className="mb-1 block text-xs font-semibold text-slate-600"
                  >
                    Sort By
                  </label>
                  <select
                    id="filter-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                  >
                    <option value="date_asc">Soonest Date</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="seats_desc">Most Seats Available</option>
                  </select>
                </div>

                <div className="flex items-end gap-2">
                  <button
                    type="submit"
                    className="flex-1 rounded-md bg-[#1C2B3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2a3f54]"
                  >
                    Apply Filters
                  </button>
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-[#1C2B3A] hover:bg-slate-200"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>
          )}
        </form>

        {activeFiltersList.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {activeFiltersList.map((label) => (
              <span
                key={label}
                className="rounded-full bg-slate-700/80 px-3 py-1 text-xs font-medium text-slate-100"
              >
                {label}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Explore by Category */}
      {categorySummary.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#1C2B3A] sm:text-xl">
              Explore by Category
            </h2>
            {filters.category && (
              <button
                type="button"
                onClick={handleClearCategory}
                className="text-xs font-semibold text-[#00BCD4] hover:underline"
              >
                Clear category ({filters.category})
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            {categorySummary.map(([category, count]) => {
              const selected =
                filters.category.toLowerCase() === category.toLowerCase();
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleSelectCategory(category)}
                  aria-pressed={selected}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition ${
                    selected
                      ? 'border-[#00BCD4] bg-[#1C2B3A] text-white shadow-sm'
                      : 'border-slate-200 bg-white text-[#1C2B3A] hover:border-[#00BCD4] hover:bg-cyan-50/40'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      selected
                        ? 'bg-[#00BCD4] text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Upcoming Events */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#1C2B3A] sm:text-xl">
            Upcoming Events
          </h2>
          <button
            type="button"
            onClick={handleResetAll}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C2B3A] transition hover:bg-slate-50"
          >
            View All Events
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading events...
          </div>
        ) : sortedEvents.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm text-slate-600">
              No upcoming events match your search.
            </p>
            <button
              type="button"
              onClick={handleResetAll}
              className="mt-3 rounded-lg bg-[#00BCD4] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00acc1]"
            >
              View All Events
            </button>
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

                    <h3 className="mt-3 text-lg font-bold text-[#1C2B3A]">
                      {ev.name}
                    </h3>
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
                      className="rounded-md bg-[#1C2B3A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#2a3f54] disabled:cursor-not-allowed disabled:bg-slate-300"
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
      </section>
    </div>
  );
}
