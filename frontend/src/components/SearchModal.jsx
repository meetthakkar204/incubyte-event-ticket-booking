import { useEffect, useMemo, useRef, useState } from 'react';
import { INDIA_LOCATIONS, INDIAN_STATES } from '../data/indiaLocations';

const ALL_INDIAN_CITIES = Array.from(
  new Set(Object.values(INDIA_LOCATIONS).flat())
).sort();

export default function SearchModal({
  isOpen,
  initialFilters,
  categories = [],
  initialSortBy = 'date_asc',
  onClose,
  onApply,
  onReset,
}) {
  const [form, setForm] = useState(initialFilters);
  const [sortBy, setSortBy] = useState(initialSortBy);
  const [validationError, setValidationError] = useState('');
  const keywordRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setForm(initialFilters);
      setSortBy(initialSortBy);
      setValidationError('');
    }
  }, [isOpen, initialFilters, initialSortBy]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    keywordRef.current?.focus();

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const cityOptions = useMemo(() => {
    if (form.state && INDIA_LOCATIONS[form.state]) {
      return INDIA_LOCATIONS[form.state];
    }
    return ALL_INDIAN_CITIES;
  }, [form.state]);

  if (!isOpen) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setValidationError('');
    if (name === 'state') {
      setForm((prev) => ({ ...prev, state: value, city: '' }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    setValidationError('');

    if (
      form.minPrice !== '' &&
      form.maxPrice !== '' &&
      Number(form.minPrice) > Number(form.maxPrice)
    ) {
      setValidationError('Minimum price cannot exceed maximum price.');
      return;
    }

    if (form.startDate && form.endDate && form.startDate > form.endDate) {
      setValidationError('From date cannot be later than To date.');
      return;
    }

    onApply(form, sortBy);
    onClose();
  }

  function handleClearAndReset() {
    setValidationError('');
    onReset();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-3 pt-12 sm:items-center sm:p-4">
      <div
        data-testid="search-modal-backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search events"
        className="relative z-10 w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#131A26] sm:p-6"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A] dark:text-slate-100">
              Search Events
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Filter by keyword, category, city, dates, or budget in ₹
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        {validationError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
          >
            {validationError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="modal-q"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Keyword (Event Name or Venue)
              </label>
              <input
                ref={keywordRef}
                id="modal-q"
                name="q"
                type="text"
                value={form.q}
                onChange={handleChange}
                placeholder="e.g. Indie Music, Stand-up, Tech Summit..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#00BCD4] focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="modal-category"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Event Type / Category
              </label>
              <select
                id="modal-category"
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#00BCD4] focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="modal-city"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                City
              </label>
              <select
                id="modal-city"
                name="city"
                value={form.city}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#00BCD4] focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
              >
                <option value="">All Cities</option>
                {cityOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="modal-state"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                State / Union Territory
              </label>
              <select
                id="modal-state"
                name="state"
                value={form.state}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#00BCD4] focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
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
                htmlFor="modal-sort"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Sort Results
              </label>
              <select
                id="modal-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#00BCD4] focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
              >
                <option value="date_asc">Soonest Date</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="seats_desc">Most Seats Available</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="modal-start-date"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                From Date
              </label>
              <input
                id="modal-start-date"
                name="startDate"
                type="date"
                value={form.startDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#00BCD4] focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="modal-end-date"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                To Date
              </label>
              <input
                id="modal-end-date"
                name="endDate"
                type="date"
                value={form.endDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#00BCD4] focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="modal-min-price"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Min Price (₹)
              </label>
              <input
                id="modal-min-price"
                name="minPrice"
                type="number"
                min="0"
                value={form.minPrice}
                onChange={handleChange}
                placeholder="₹0"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#00BCD4] focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="modal-max-price"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
              >
                Max Price (₹)
              </label>
              <input
                id="modal-max-price"
                name="maxPrice"
                type="number"
                min="0"
                value={form.maxPrice}
                onChange={handleChange}
                placeholder="₹5000"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#00BCD4] focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={handleClearAndReset}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Reset Filters
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#00BCD4] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#00acc1]"
            >
              Search Events
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
