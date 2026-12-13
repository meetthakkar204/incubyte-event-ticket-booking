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
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#FF6B00]/60 hover:shadow-lg dark:border-[#303038] dark:bg-[#202027]">
      <Link to={`/events/${event.id}`} state={{ event }} className="block">
        <EventCover event={event} variant="card" />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#A1A1AA]">
            <span>
              {new Date(event.event_datetime).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </span>
            {isSoldOut ? (
              <span className="font-semibold text-[#EF4444]">Sold Out</span>
            ) : isPast ? (
              <span className="font-semibold text-[#FF8A35]">Started</span>
            ) : (
              <span className="font-medium text-[#22C55E]">
                {event.seats_available} seats left
              </span>
            )}
          </div>

          <h3 className="mt-2 line-clamp-2 text-base font-bold text-[#0F172A] transition group-hover:text-[#FF6B00] dark:text-white dark:group-hover:text-[#FF8A35]">
            <Link to={`/events/${event.id}`} state={{ event }}>
              {event.name}
            </Link>
          </h3>

          <p className="mt-1 line-clamp-1 text-xs text-slate-600 dark:text-[#A1A1AA]">
            {event.venue}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-[#303038]">
          <div>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-[#A1A1AA]">
              Starting from
            </span>
            <span className="text-base font-extrabold text-[#0F172A] dark:text-white">
              ₹{Number(event.ticket_price).toLocaleString('en-IN')}
            </span>
          </div>
          <Link
            to={`/events/${event.id}`}
            state={{ event }}
            className="rounded-xl bg-[#FF6B00] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#FF8A35]"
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
  const [locationStatus, setLocationStatus] = useState('idle');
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

  function handleQuickCategory(cat) {
    const next = {
      ...filters,
      category: filters.category === cat ? '' : cat,
    };
    handleApplySearch(next, sortBy);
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
      <section className="rounded-2xl border border-slate-200 bg-white px-5 py-8 shadow-sm dark:border-[#303038] dark:bg-[#18181F] sm:px-8 sm:py-11">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-block rounded-full border border-[#FF6B00]/30 bg-[#FF6B00]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#FF6B00]">
            Live Across India
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-white sm:text-4xl">
            Find Your Next Live Experience
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-[#A1A1AA] sm:text-base">
            Concerts, tech summits, comedy nights, and cultural festivals — book
            instantly in ₹.
          </p>

          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            className="mt-6 flex w-full items-center gap-3 rounded-2xl border border-slate-300 bg-[#F7F8FA] px-4 py-3.5 text-left text-sm text-slate-500 shadow-sm transition hover:border-[#FF6B00] dark:border-[#303038] dark:bg-[#101014] dark:text-[#A1A1AA] dark:hover:border-[#FF6B00]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FF6B00"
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
            <span className="shrink-0 rounded-xl bg-[#FF6B00] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#FF8A35]">
              Search
            </span>
          </button>

          <input
            type="text"
            readOnly
            aria-label="Open event search modal"
            placeholder="Search events, concerts, movies, comedy shows..."
            onClick={() => setSearchModalOpen(true)}
            className="sr-only"
          />

          {categories.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {categories.map((cat) => {
                const active =
                  filters.category.toLowerCase() === cat.toLowerCase();
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleQuickCategory(cat)}
                    className={`rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
                      active
                        ? 'border-[#FF6B00] bg-[#FF6B00] text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#FF6B00]/60 dark:border-[#303038] dark:bg-[#202027] dark:text-[#A1A1AA] dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}

          {activeChips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {activeChips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-[#FF6B00]/30 bg-[#FF6B00]/10 px-3 py-1 text-xs font-medium text-[#FF8A35]"
                >
                  {chip}
                </span>
              ))}
              <button
                type="button"
                onClick={handleResetAll}
                className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-300 dark:bg-[#202027] dark:text-white dark:hover:bg-[#303038]"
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
          className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-4 py-3 text-sm text-[#EF4444]"
        >
          {error}
        </div>
      )}

      {/* Search Results Section */}
      {isFiltered && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A] dark:text-white">
                Search Results ({sortedSearchResults.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#A1A1AA]">
                Matching upcoming events for your selected filters
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetAll}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:bg-slate-50 dark:border-[#303038] dark:bg-[#18181F] dark:text-white dark:hover:bg-[#202027]"
            >
              Clear Filters
            </button>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-[#303038] dark:bg-[#18181F] dark:text-[#A1A1AA]">
              Searching events...
            </div>
          ) : sortedSearchResults.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-[#303038] dark:bg-[#18181F]">
              <p className="text-sm text-slate-600 dark:text-[#A1A1AA]">
                No upcoming events match your search criteria.
              </p>
              <button
                type="button"
                onClick={handleResetAll}
                className="mt-3 rounded-xl bg-[#FF6B00] px-4 py-2 text-xs font-semibold text-white hover:bg-[#FF8A35]"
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
            <h2 className="text-xl font-bold text-[#0F172A] dark:text-white sm:text-2xl">
              Top 10 Events Right Now
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#A1A1AA]">
              Soonest upcoming events available to book on TicketSetu
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            className="text-xs font-semibold text-[#FF6B00] hover:text-[#FF8A35] hover:underline"
          >
            Filter all events →
          </button>
        </div>

        {loading && top10Events.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-[#303038] dark:bg-[#18181F] dark:text-[#A1A1AA]">
            Loading upcoming events...
          </div>
        ) : top10Events.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-[#303038] dark:bg-[#18181F] dark:text-[#A1A1AA]">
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
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#303038] dark:bg-[#18181F] sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A] dark:text-white sm:text-2xl">
                {selectedCity
                  ? `Explore Events in ${selectedCity}`
                  : 'Explore Events in Your City'}
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-[#A1A1AA] sm:text-sm">
                Allow location access to discover events happening near you, or
                choose a city manually.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={locationStatus === 'locating'}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6B00] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#FF8A35] disabled:opacity-60 sm:text-sm"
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
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-[#0F172A] focus:border-[#FF6B00] focus:outline-none dark:border-[#303038] dark:bg-[#101014] dark:text-white sm:text-sm"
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
            <p className="mt-3 rounded-xl border border-[#FF8A35]/30 bg-[#FF6B00]/10 px-3.5 py-2 text-xs font-medium text-[#FF8A35]">
              {locationNotice}
            </p>
          )}
        </div>

        {cityEvents.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-[#303038] dark:bg-[#18181F]">
            <p className="text-sm text-slate-600 dark:text-[#A1A1AA]">
              {selectedCity
                ? `No upcoming events found in ${selectedCity} right now.`
                : 'No upcoming events available right now.'}
            </p>
            {selectedCity && (
              <button
                type="button"
                onClick={() => setSelectedCity('')}
                className="mt-3 rounded-xl border border-slate-300 px-4 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 dark:border-[#303038] dark:text-white dark:hover:bg-[#202027]"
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
