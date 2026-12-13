import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/client';
import { INDIA_LOCATIONS, INDIAN_STATES } from '../data/indiaLocations';

const EVENT_CATEGORIES = [
  'Music',
  'Technology',
  'Comedy',
  'Business',
  'Theater & Natak',
  'Sports',
  'Workshop',
  'Cultural & Festival',
  'Exhibition',
  'Other',
];

const EMPTY_FORM = {
  event_code: '',
  name: '',
  state: '',
  city: '',
  venueName: '',
  category: '',
  customCategory: '',
  event_datetime: '',
  ticket_price: '',
  total_seats: '',
  seats_available: '',
};

function parseVenue(venueStr = '') {
  const parts = venueStr.split(',').map((s) => s.trim());
  if (parts.length >= 3) {
    const state = parts[parts.length - 1];
    const city = parts[parts.length - 2];
    const venueName = parts.slice(0, parts.length - 2).join(', ');
    if (INDIA_LOCATIONS[state]) {
      return { state, city, venueName };
    }
  }
  return { state: '', city: '', venueName: venueStr };
}

function toLocalDateTimeInput(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

function resolveCategory(data) {
  if (data.category === 'Other') {
    return data.customCategory.trim();
  }
  return data.category.trim();
}

export default function AdminPanel({ onChanged }) {
  const [adminEvents, setAdminEvents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [createForm, setCreateForm] = useState(EMPTY_FORM);
  const [editForm, setEditForm] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  async function loadAdminEvents() {
    try {
      const data = await apiRequest('/api/events');
      setAdminEvents(data.events || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  useEffect(() => {
    loadAdminEvents();
  }, []);

  const createCities = createForm.state ? INDIA_LOCATIONS[createForm.state] || [] : [];
  const editCities = editForm?.state ? INDIA_LOCATIONS[editForm.state] || [] : [];

  function handleCreateChange(e) {
    const { name, value } = e.target;
    if (name === 'state') {
      setCreateForm((prev) => ({ ...prev, state: value, city: '' }));
    } else if (name === 'category') {
      setCreateForm((prev) => ({
        ...prev,
        category: value,
        customCategory: value === 'Other' ? prev.customCategory : '',
      }));
    } else {
      setCreateForm((prev) => ({ ...prev, [name]: value }));
    }
  }

  function handleEditChange(e) {
    const { name, value } = e.target;
    if (name === 'state') {
      setEditForm((prev) => ({ ...prev, state: value, city: '' }));
    } else if (name === 'category') {
      setEditForm((prev) => ({
        ...prev,
        category: value,
        customCategory: value === 'Other' ? prev.customCategory : '',
      }));
    } else {
      setEditForm((prev) => ({ ...prev, [name]: value }));
    }
  }

  function openEditModal(ev) {
    const parsed = parseVenue(ev.venue);
    const existingCat = ev.category || '';
    const isStandardCat = EVENT_CATEGORIES.includes(existingCat) && existingCat !== 'Other';

    setEditingEvent(ev);
    setEditForm({
      event_code: ev.event_code || '',
      name: ev.name || '',
      state: parsed.state,
      city: parsed.city,
      venueName: parsed.venueName,
      category: isStandardCat ? existingCat : existingCat ? 'Other' : '',
      customCategory: isStandardCat ? '' : existingCat,
      event_datetime: toLocalDateTimeInput(ev.event_datetime),
      ticket_price: String(ev.ticket_price ?? ''),
      total_seats: String(ev.total_seats ?? ''),
      seats_available: String(ev.seats_available ?? ''),
    });
    setFeedback({ type: '', text: '' });
  }

  function closeEditModal() {
    setEditingEvent(null);
    setEditForm(null);
  }

  function validateEventData(data, isEdit) {
    const totalSeats = Number(data.total_seats);
    const ticketPrice = Number(data.ticket_price);
    const availableSeats = isEdit ? Number(data.seats_available) : totalSeats;
    const finalCategory = resolveCategory(data);

    if (!data.event_code.trim() || !data.name.trim() || !finalCategory) {
      return 'Please fill out event code, name, and category.';
    }
    if (!data.state || !data.city || !data.venueName.trim()) {
      return 'Please select a state, city, and enter a venue or hall name.';
    }
    if (!data.event_datetime || Number.isNaN(new Date(data.event_datetime).getTime())) {
      return 'Please provide a valid event date and time.';
    }
    if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
      return 'Ticket price must be ₹0 or higher.';
    }
    if (!Number.isInteger(totalSeats) || totalSeats < 0) {
      return 'Total seats must be a whole number of 0 or more.';
    }
    if (isEdit) {
      if (!Number.isInteger(availableSeats) || availableSeats < 0) {
        return 'Available seats must be a whole number of 0 or more.';
      }
      if (availableSeats > totalSeats) {
        return 'Available seats cannot exceed total seats.';
      }
    }
    return '';
  }

  function handleCreateSubmit(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    const errorMsg = validateEventData(createForm, false);
    if (errorMsg) {
      setFeedback({ type: 'error', text: errorMsg });
      return;
    }

    const totalSeats = Number(createForm.total_seats);
    const formattedVenue = `${createForm.venueName.trim()}, ${createForm.city}, ${createForm.state}`;
    const payload = {
      event_code: createForm.event_code.trim(),
      name: createForm.name.trim(),
      venue: formattedVenue,
      category: resolveCategory(createForm),
      event_datetime: new Date(createForm.event_datetime).toISOString(),
      ticket_price: Number(createForm.ticket_price),
      total_seats: totalSeats,
      seats_available: totalSeats,
    };

    setConfirmState({
      action: 'create',
      title: 'Confirm New Event',
      message: `Create "${payload.name}" (${payload.event_code}) at ${payload.venue} for ₹${Number(payload.ticket_price).toLocaleString('en-IN')} with ${payload.total_seats} seats?`,
      confirmLabel: 'Create Event',
      tone: 'primary',
      payload,
    });
  }

  function handleEditSubmit(e) {
    e.preventDefault();
    if (!editForm || !editingEvent) return;
    setFeedback({ type: '', text: '' });

    const errorMsg = validateEventData(editForm, true);
    if (errorMsg) {
      setFeedback({ type: 'error', text: errorMsg });
      return;
    }

    const formattedVenue = `${editForm.venueName.trim()}, ${editForm.city}, ${editForm.state}`;
    const payload = {
      event_code: editForm.event_code.trim(),
      name: editForm.name.trim(),
      venue: formattedVenue,
      category: resolveCategory(editForm),
      event_datetime: new Date(editForm.event_datetime).toISOString(),
      ticket_price: Number(editForm.ticket_price),
      total_seats: Number(editForm.total_seats),
      seats_available: Number(editForm.seats_available),
    };

    setConfirmState({
      action: 'update',
      id: editingEvent.id,
      title: 'Confirm Event Changes',
      message: `Save changes to "${payload.name}" (${payload.event_code})?`,
      confirmLabel: 'Save Changes',
      tone: 'primary',
      payload,
    });
  }

  function requestDelete(ev) {
    setFeedback({ type: '', text: '' });
    setConfirmState({
      action: 'delete',
      id: ev.id,
      title: 'Delete Event',
      message: `Are you sure you want to delete "${ev.name}" (${ev.event_code})? This cannot be undone.`,
      confirmLabel: 'Delete Event',
      tone: 'danger',
    });
  }

  async function executeConfirmedAction() {
    if (!confirmState) return;
    setIsSubmitting(true);
    setFeedback({ type: '', text: '' });

    try {
      if (confirmState.action === 'create') {
        await apiRequest('/api/events', {
          method: 'POST',
          body: JSON.stringify(confirmState.payload),
        });
        setCreateForm(EMPTY_FORM);
        setFeedback({ type: 'success', text: 'Event created.' });
      } else if (confirmState.action === 'update') {
        await apiRequest(`/api/events/${confirmState.id}`, {
          method: 'PUT',
          body: JSON.stringify(confirmState.payload),
        });
        closeEditModal();
        setFeedback({ type: 'success', text: 'Event updated.' });
      } else if (confirmState.action === 'delete') {
        await apiRequest(`/api/events/${confirmState.id}`, {
          method: 'DELETE',
        });
        setFeedback({ type: 'success', text: 'Event removed.' });
      }

      setConfirmState(null);
      await loadAdminEvents();
      onChanged?.();
    } catch (err) {
      setConfirmState(null);
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setIsSubmitting(false);
    }
  }

  const createVenuePreview =
    createForm.venueName.trim() && createForm.city && createForm.state
      ? `${createForm.venueName.trim()}, ${createForm.city}, ${createForm.state}`
      : '';

  const editVenuePreview =
    editForm && editForm.venueName.trim() && editForm.city && editForm.state
      ? `${editForm.venueName.trim()}, ${editForm.city}, ${editForm.state}`
      : '';

  const metrics = useMemo(() => {
    let totalSeats = 0;
    let availableSeats = 0;
    let soldRevenue = 0;
    const categoryCounts = new Map();

    for (const ev of adminEvents) {
      const cap = Number(ev.total_seats) || 0;
      const avail = Number(ev.seats_available) || 0;
      const sold = Math.max(0, cap - avail);
      const price = Number(ev.ticket_price) || 0;

      totalSeats += cap;
      availableSeats += avail;
      soldRevenue += sold * price;
      if (ev.category) {
        categoryCounts.set(ev.category, (categoryCounts.get(ev.category) || 0) + 1);
      }
    }

    const ticketsSold = Math.max(0, totalSeats - availableSeats);
    const categories = Array.from(categoryCounts.entries()).sort((a, b) => b[1] - a[1]);

    return {
      totalEvents: adminEvents.length,
      ticketsSold,
      availableSeats,
      soldRevenue,
      categories,
    };
  }, [adminEvents]);

  const filteredAdminEvents = useMemo(() => {
    if (!searchQuery.trim()) return adminEvents;
    const q = searchQuery.trim().toLowerCase();
    return adminEvents.filter(
      (ev) =>
        ev.name?.toLowerCase().includes(q) ||
        ev.event_code?.toLowerCase().includes(q) ||
        ev.venue?.toLowerCase().includes(q) ||
        ev.category?.toLowerCase().includes(q)
    );
  }, [adminEvents, searchQuery]);

  return (
    <div className="space-y-6 text-[#0F172A] dark:text-white">
      {/* Admin Overview KPIs (computed from live GET /api/events) */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#303038] dark:bg-[#18181F]">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-[#A1A1AA]">
            Upcoming Events
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#0F172A] dark:text-white">
            {metrics.totalEvents}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#303038] dark:bg-[#18181F]">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-[#A1A1AA]">
            Tickets Sold
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#FF6B00]">
            {metrics.ticketsSold.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#303038] dark:bg-[#18181F]">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-[#A1A1AA]">
            Seats Available
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#22C55E]">
            {metrics.availableSeats.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#303038] dark:bg-[#18181F]">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-[#A1A1AA]">
            Sold Revenue (Est.)
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#0F172A] dark:text-white">
            ₹{metrics.soldRevenue.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {metrics.categories.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#303038] dark:bg-[#18181F]">
          <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">
            Events by Category
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {metrics.categories.map(([cat, count]) => {
              const pct = Math.round((count / Math.max(1, metrics.totalEvents)) * 100);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-200">{cat}</span>
                    <span className="text-slate-500 dark:text-[#A1A1AA]">{count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#101014]">
                    <div
                      className="h-full rounded-full bg-[#FF6B00]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <form
        onSubmit={handleCreateSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#303038] dark:bg-[#18181F]"
      >
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-[#303038]">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">Create New Event</h2>
            <p className="text-xs text-slate-500 dark:text-[#A1A1AA]">
              Select a category, state, and city so buyers can filter events easily.
            </p>
          </div>
          <span className="rounded-full bg-[#FF6B00]/15 px-2.5 py-1 text-xs font-semibold text-[#FF6B00]">
            INR (₹)
          </span>
        </div>

        {feedback.text && !editingEvent && (
          <div
            className={`mb-4 rounded-lg px-3.5 py-2.5 text-sm ${
              feedback.type === 'error'
                ? 'border border-red-200 bg-red-50 text-red-700'
                : 'border border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Event Code
            </label>
            <input
              name="event_code"
              required
              value={createForm.event_code}
              onChange={handleCreateChange}
              placeholder="e.g. EVT-101"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Event Name
            </label>
            <input
              name="name"
              required
              value={createForm.name}
              onChange={handleCreateChange}
              placeholder="Event Name"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Category
            </label>
            <select
              name="category"
              required
              value={createForm.category}
              onChange={handleCreateChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
            >
              <option value="">Select Category</option>
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {createForm.category === 'Other' && (
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Custom Category Name
              </label>
              <input
                name="customCategory"
                required
                value={createForm.customCategory}
                onChange={handleCreateChange}
                placeholder="Enter custom category"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              State / Union Territory
            </label>
            <select
              name="state"
              required
              value={createForm.state}
              onChange={handleCreateChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
            >
              <option value="">Select State / UT</option>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              City
            </label>
            <select
              name="city"
              required
              value={createForm.city}
              onChange={handleCreateChange}
              disabled={!createForm.state}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
            >
              <option value="">
                {createForm.state ? 'Select City' : 'Select State First'}
              </option>
              {createCities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Venue / Hall Name
            </label>
            <input
              name="venueName"
              required
              value={createForm.venueName}
              onChange={handleCreateChange}
              placeholder="Auditorium or Venue Name"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Date & Time
            </label>
            <input
              name="event_datetime"
              type="datetime-local"
              required
              value={createForm.event_datetime}
              onChange={handleCreateChange}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Ticket Price (₹)
            </label>
            <input
              name="ticket_price"
              type="number"
              min="0"
              step="1"
              required
              value={createForm.ticket_price}
              onChange={handleCreateChange}
              placeholder="₹499"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Total Seats
            </label>
            <input
              name="total_seats"
              type="number"
              min="0"
              step="1"
              required
              value={createForm.total_seats}
              onChange={handleCreateChange}
              placeholder="e.g. 200"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
            />
          </div>
        </div>

        {createVenuePreview && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <span>
              Location: <strong className="text-[#1C2B3A]">{createVenuePreview}</strong>
            </span>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(createVenuePreview)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0097A7] hover:underline"
            >
              Open in Google Maps ↗
            </a>
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            className="rounded-xl bg-[#FF6B00] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#FF8A35]"
          >
            Create Event
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
            Manage Events ({filteredAdminEvents.length})
          </h3>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter events by name, code, or venue..."
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#FF6B00] focus:outline-none dark:border-[#303038] dark:bg-[#18181F] dark:text-white sm:w-72"
          />
        </div>

        {filteredAdminEvents.map((ev) => (
          <div
            key={ev.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-[#303038] dark:bg-[#18181F]"
          >
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-[#0F172A] dark:text-white">{ev.name}</p>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-[#202027] dark:text-[#A1A1AA]">
                  {ev.event_code}
                </span>
                {ev.category && (
                  <span className="rounded bg-[#FF6B00]/15 px-2 py-0.5 text-xs font-medium text-[#FF6B00]">
                    {ev.category}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-[#A1A1AA]">
                {ev.venue} · {ev.seats_available} / {ev.total_seats} seats available ·{' '}
                <span className="font-semibold text-[#0F172A] dark:text-white">
                  ₹{Number(ev.ticket_price).toLocaleString('en-IN')}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEditModal(ev)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-[#0F172A] transition hover:bg-slate-50 dark:border-[#303038] dark:bg-[#202027] dark:text-white dark:hover:bg-[#303038]"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => requestDelete(ev)}
                className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-1.5 text-xs font-medium text-[#EF4444] transition hover:bg-[#EF4444]/20"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {editingEvent && editForm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#131A26]">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A] dark:text-slate-100">Edit Event Details</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Update event information, location, schedule, pricing, and seat counts.
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                className="rounded-lg px-2.5 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            {feedback.text && feedback.type === 'error' && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                {feedback.text}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Event Code
                  </label>
                  <input
                    name="event_code"
                    required
                    value={editForm.event_code}
                    onChange={handleEditChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Event Name
                  </label>
                  <input
                    name="name"
                    required
                    value={editForm.name}
                    onChange={handleEditChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Category
                  </label>
                  <select
                    name="category"
                    required
                    value={editForm.category}
                    onChange={handleEditChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                  >
                    <option value="">Select Category</option>
                    {EVENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Date & Time
                  </label>
                  <input
                    name="event_datetime"
                    type="datetime-local"
                    required
                    value={editForm.event_datetime}
                    onChange={handleEditChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                  />
                </div>

                {editForm.category === 'Other' && (
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Custom Category Name
                    </label>
                    <input
                      name="customCategory"
                      required
                      value={editForm.customCategory}
                      onChange={handleEditChange}
                      placeholder="Enter custom category"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    State / Union Territory
                  </label>
                  <select
                    name="state"
                    required
                    value={editForm.state}
                    onChange={handleEditChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                  >
                    <option value="">Select State / UT</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    City
                  </label>
                  <select
                    name="city"
                    required
                    value={editForm.city}
                    onChange={handleEditChange}
                    disabled={!editForm.state}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="">
                      {editForm.state ? 'Select City' : 'Select State First'}
                    </option>
                    {editCities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Venue / Hall Name
                  </label>
                  <input
                    name="venueName"
                    required
                    value={editForm.venueName}
                    onChange={handleEditChange}
                    placeholder="Auditorium or Venue Name"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Ticket Price (₹)
                  </label>
                  <input
                    name="ticket_price"
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={editForm.ticket_price}
                    onChange={handleEditChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Total Seats
                  </label>
                  <input
                    name="total_seats"
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={editForm.total_seats}
                    onChange={handleEditChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Seats Available
                  </label>
                  <input
                    name="seats_available"
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={editForm.seats_available}
                    onChange={handleEditChange}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#00BCD4] focus:outline-none"
                  />
                </div>
              </div>

              {editVenuePreview && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  <span>
                    Location: <strong className="text-[#1C2B3A]">{editVenuePreview}</strong>
                  </span>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(editVenuePreview)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#0097A7] hover:underline"
                  >
                    Open in Google Maps ↗
                  </a>
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1C2B3A] px-5 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Review Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#131A26]">
            <h4 className="text-base font-semibold text-[#0F172A] dark:text-slate-100">{confirmState.title}</h4>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{confirmState.message}</p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setConfirmState(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={executeConfirmedAction}
                className={`rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${
                  confirmState.tone === 'danger'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-[#0097A7] hover:bg-[#00838F]'
                }`}
              >
                {isSubmitting ? 'Processing...' : confirmState.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}