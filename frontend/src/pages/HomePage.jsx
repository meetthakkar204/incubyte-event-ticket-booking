import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import EventCover from '../components/EventCover';
import SearchModal from '../components/SearchModal';
import { INDIA_LOCATIONS } from '../data/indiaLocations';

const INITIAL_FILTERS = {
  q: '',
  state: '',
  city: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

const ALL_CITIES = Array.from(
  new Set(Object.values(INDIA_LOCATIONS).flat())
).sort();

function EventCard({ event }) {
  const isPast = new Date(event.event_datetime) <= new Date();
  const isSoldOut = event.seats_available <= 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#00BCD4]/60 hover:shadow-md dark:border-slate-800 dark:bg-[#131A26]">
      <Link to={`/events/${event.id}`} state={{ event }} className="block">
        <EventCover event={event} variant="card" />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              {new Date(event.event_datetime).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </span>
            {isSoldOut ? (
              <span className="font-semibold text-red-600 dark:text-red-400">
                Sold Out
              </span>
            ) : isPast ? (
              <span className="font-semibold text-amber-600 dark:text-amber-400">
                Started
              </span>
            ) : (
              <span className="font-medium text-emerald-700 dark:text-emerald-400">
                {event.seats_available} seats left
              </span>
            )}
          </div>

          <h3 className="mt-2 line-clamp-2 text-base font-bold text-[#0F172A] transition group-hover:text-[#0891B2] dark:text-slate-100 dark:group-hover:text-cyan-300">
            <Link to={`/events/${event.id}`} state={{ event }}>
              {event.name}
            </Link>
          </h3>

          <p className="mt-1 line-clamp-1 text-xs text-slate-600 dark:text-slate-400">
            {event.venue}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
          <div>
            <span className="block text-[11px] uppercase tracking-wide text-slate-400">
              Starting from
            </span>
            <span className="text-base font-bold text-[#0F172A] dark:text-slate-100">
              ₹{Number(event.ticket_price).toLocaleString('en-IN')}
            </span>
          </div>
          <Link
            to={`/events/${event.id}`}
            state={{ event }}
            className="rounded-lg bg-[#1C2B3A] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#273B4F] dark:bg-[#00BCD4] dark:text-[#0B0F17] dark:hover:bg-cyan-300"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function HomePage({
  events,
  allEvents = [],
  loading = false,
  error = '',
  isFiltered = false,
  onSearch,
  onResetSearch,
}) {
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('date_asc');

  const [selectedCity, setSelectedCity] = useState('');
  const [locationStatus, setLocationStatus] = useState('idle'); // idle | locating | granted | denied | unavailable
  const [locationNotice, setLocationNotice] = useState('');

  const categories = useMemo(() => {
    const source = allEvents.length > 0 ? allEvents : events;
    return Array.from(
      new Set(source.map((ev) => ev.category).filter(Boolean))
    ).sort();
  }, [allEvents, events]);

  const top10Events = useMemo(() => {
    const source = allEvents.length > 0 ? allEvents : events;
    return [...source]
      .sort((a, b) => new Date(a.event_datetime) - new Date(b.event_datetime))
      .slice(0, 10);
  }, [allEvents, events]);

  const sortedSearchResults = useMemo(() => {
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

  const cityEvents = useMemo(() => {
    const source = allEvents.length > 0 ? allEvents : events;
    if (!selectedCity) {
      return source.slice(0, 6);
    }
    const needle = selectedCity.toLowerCase();
    return source.filter((ev) => ev.venue?.toLowerCase().includes(needle));
  }, [allEvents, events, selectedCity]);

  function handleApplySearch(nextFilters, nextSortBy) {
    setFilters(nextFilters);
    setSortBy(nextSortBy);
    const hasAny = Object.values(nextFilters).some(
      (v) => String(v).trim() !== ''
    );
    if (!hasAny) {
      onResetSearch();
    } else {
      onSearch(nextFilters);
    }
  }

  function handleResetAll() {
    setFilters(INITIAL_FILTERS);
    setSortBy('date_asc');
    onResetSearch();
  }

  function handleUseMyLocation() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationStatus('unavailable');
      setLocationNotice(
        'Location access was denied or unavailable. Select a city below to explore events.'
      );
      return;
    }

    setLocationStatus('locating');
    setLocationNotice('');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          if (!res.ok) throw new Error('Reverse geocode failed');
          const data = await res.json();
          const addr = data.address || {};
          const detectedCity =
            addr.city || addr.town || addr.state_district || addr.state || '';
          if (detectedCity) {
            setSelectedCity(detectedCity);
            setLocationStatus('granted');
            setLocationNotice('');
          } else {
            setLocationStatus('unavailable');
            setLocationNotice(
              'Could not determine your city automatically. Select a city below to explore events.'
            );
          }
        } catch {
          setLocationStatus('unavailable');
          setLocationNotice(
            'Location lookup is currently unavailable. Select a city below to explore events.'
          );
        }
      },
      () => {
        setLocationStatus('denied');
        setLocationNotice(
          'Location access was denied or unavailable. Select a city below to explore events.'
        );
      },
      { timeout: 8000 }
    );
  }

  const activeChips = useMemo(() => {
    const chips = [];
    if (filters.q) chips.push(`"${filters.q}"`);
    if (filters.category) chips.push(filters.category);
    if (filters.city) chips.push(filters.city);
    if (filters.state) chips.push(filters.state);
    if (filters.startDate) chips.push(`From ${filters.startDate}`);
    if (filters.endDate) chips.push(`To ${filters.endDate}`);
    if (filters.minPrice) chips.push(`Min ₹${filters.minPrice}`);
    if (filters.maxPrice) chips.push(`Max ₹${filters.maxPrice}`);
    return chips;
  }, [filters]);

  return (
    <div className="space-y-10">
      {/* 2. Main Event Search Bar */}
      <section className="rounded-2xl bg-[#14213D] px-5 py-7 text-white shadow-sm dark:border dark:border-slate-800 dark:bg-[#131A26] sm:px-8 sm:py-10">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
            Find Your Next Live Experience
          </h1>
          <p className="mt-2 text-sm text-slate-300 sm:text-base">
            Concerts, tech summits, comedy nights, and cultural festivals across
            India.
          </p>

          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            className="mt-6 flex w-full items-center gap-3 rounded-xl border border-slate-200/20 bg-white px-4 py-3.5 text-left text-sm text-slate-500 shadow-lg transition hover:border-[#00BCD4] dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-400"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#00BCD4"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span className="flex-1 truncate">
              {filters.q
                ? filters.q
                : 'Search events, concerts, movies, comedy shows...'}
            </span>
            <span className="shrink-0 rounded-lg bg-[#00BCD4] px-3.5 py-1.5 text-xs font-bold text-white">
              Search
            </span>
          </button>

          {/* Screen-reader / testing accessible placeholder input synced to modal */}
          <input
            type="text"
            readOnly
            aria-label="Open event search modal"
            placeholder="Search events, concerts, movies, comedy shows..."
            onClick={() => setSearchModalOpen(true)}
            className="sr-only"
          />

          {activeChips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {activeChips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-cyan-200"
                >
                  {chip}
                </span>
              ))}
              <button
                type="button"
                onClick={handleResetAll}
                className="rounded-full bg-[#00BCD4]/20 px-3 py-1 text-xs font-semibold text-cyan-200 hover:bg-[#00BCD4]/30"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {/* Search Results Section (shown when filters/search are active) */}
      {isFiltered && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A] dark:text-slate-100">
                Search Results ({sortedSearchResults.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Matching upcoming events for your selected filters
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetAll}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#131A26] dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Clear Filters
            </button>
          </div>

          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#131A26] dark:text-slate-400">
              Searching events...
            </div>
          ) : sortedSearchResults.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#131A26]">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No upcoming events match your search criteria.
              </p>
              <button
                type="button"
                onClick={handleResetAll}
                className="mt-3 rounded-lg bg-[#00BCD4] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00acc1]"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {sortedSearchResults.map((ev) => (
                <EventCard key={ev.id} event={ev} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* 3A. Explore Events — Top 10 Current Events */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#0F172A] dark:text-slate-100 sm:text-2xl">
              Top 10 Events Right Now
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Soonest upcoming events available to book on TicketSetu
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            className="text-xs font-semibold text-[#0891B2] hover:underline dark:text-cyan-400"
          >
            Filter all events →
          </button>
        </div>

        {loading && top10Events.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#131A26] dark:text-slate-400">
            Loading upcoming events...
          </div>
        ) : top10Events.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#131A26] dark:text-slate-400">
            No upcoming events available right now.
          </div>
        ) : (
          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
            {top10Events.map((ev) => (
              <div
                key={ev.id}
                className="w-[270px] shrink-0 snap-start sm:w-[290px]"
              >
                <EventCard event={ev} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3B. Explore Events in Your City */}
      <section className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A26] sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A] dark:text-slate-100 sm:text-2xl">
                {selectedCity
                  ? `Explore Events in ${selectedCity}`
                  : 'Explore Events in Your City'}
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
                Allow location access to discover events happening near you, or
                choose a city manually.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={locationStatus === 'locating'}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00BCD4] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#00acc1] disabled:opacity-60 sm:text-sm"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>
                  {locationStatus === 'locating'
                    ? 'Detecting city...'
                    : 'Use My Location'}
                </span>
              </button>

              <select
                aria-label="Choose city"
                value={selectedCity}
                onChange={(e) => {
                  setSelectedCity(e.target.value);
                  setLocationNotice('');
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-[#0F172A] focus:border-[#00BCD4] focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100 sm:text-sm"
              >
                <option value="">All Cities</option>
                {ALL_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {locationNotice && (
            <p className="mt-3 rounded-lg bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
              {locationNotice}
            </p>
          )}
        </div>

        {cityEvents.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#131A26]">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {selectedCity
                ? `No upcoming events found in ${selectedCity} right now.`
                : 'No upcoming events available right now.'}
            </p>
            {selectedCity && (
              <button
                type="button"
                onClick={() => setSelectedCity('')}
                className="mt-3 rounded-lg border border-slate-300 px-4 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Show All Cities
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cityEvents.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>
        )}
      </section>

      <SearchModal
        isOpen={searchModalOpen}
        initialFilters={filters}
        categories={categories}
        initialSortBy={sortBy}
        onClose={() => setSearchModalOpen(false)}
        onApply={handleApplySearch}
        onReset={handleResetAll}
      />
    </div>
  );
}
