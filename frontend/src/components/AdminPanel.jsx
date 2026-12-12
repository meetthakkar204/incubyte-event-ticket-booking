import { useState } from 'react';
import { apiRequest } from '../api/client';

const EMPTY_FORM = {
  event_code: '',
  name: '',
  venue: '',
  category: '',
  event_datetime: '',
  ticket_price: '',
  total_seats: '',
};

export default function AdminPanel({ events, onChanged }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [seatInputs, setSeatInputs] = useState({});
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function startEdit(ev) {
    setEditingId(ev.id);
    setForm({
      event_code: ev.event_code,
      name: ev.name,
      venue: ev.venue,
      category: ev.category,
      event_datetime: ev.event_datetime
        ? new Date(ev.event_datetime).toISOString().slice(0, 16)
        : '',
      ticket_price: String(ev.ticket_price),
      total_seats: String(ev.total_seats),
    });
    setFeedback({ type: '', text: '' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    const payload = {
      event_code: form.event_code.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category.trim(),
      event_datetime: new Date(form.event_datetime).toISOString(),
      ticket_price: Number(form.ticket_price),
      total_seats: Number(form.total_seats),
    };

    try {
      if (editingId) {
        await apiRequest(`/api/events/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setFeedback({ type: 'success', text: 'Event updated successfully.' });
        setEditingId(null);
      } else {
        await apiRequest('/api/events', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setFeedback({ type: 'success', text: 'Event created successfully.' });
      }
      setForm(EMPTY_FORM);
      onChanged();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  async function handleDelete(id) {
    setFeedback({ type: '', text: '' });
    try {
      await apiRequest(`/api/events/${id}`, { method: 'DELETE' });
      setFeedback({ type: 'success', text: 'Event deleted.' });
      onChanged();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  async function handleAddSeats(id) {
    setFeedback({ type: '', text: '' });
    const seats = Number(seatInputs[id] || 0);
    try {
      await apiRequest(`/api/events/${id}/add-seats`, {
        method: 'POST',
        body: JSON.stringify({ seats }),
      });
      setFeedback({ type: 'success', text: `Added ${seats} seats.` });
      setSeatInputs((prev) => ({ ...prev, [id]: '' }));
      onChanged();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
      >
        <h2 className="mb-3 text-base font-semibold text-slate-800">
          {editingId ? 'Update Event' : 'Create New Event'}
        </h2>

        {feedback.text && (
          <div
            className={`mb-3 rounded-md px-3 py-2 text-sm ${
              feedback.type === 'error'
                ? 'bg-red-50 text-red-700'
                : 'bg-green-50 text-green-700'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input
            name="event_code"
            required
            value={form.event_code}
            onChange={handleChange}
            placeholder="Event Code (e.g. EVT-101)"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
          />
          <input
            name="name"
            required
            value={form.name}
            onChange={handleChange}
            placeholder="Event Name"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
          />
          <input
            name="venue"
            required
            value={form.venue}
            onChange={handleChange}
            placeholder="Venue"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
          />
          <input
            name="category"
            required
            value={form.category}
            onChange={handleChange}
            placeholder="Category"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
          />
          <input
            name="event_datetime"
            type="datetime-local"
            required
            value={form.event_datetime}
            onChange={handleChange}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
          />
          <input
            name="ticket_price"
            type="number"
            min="0"
            step="0.01"
            required
            value={form.ticket_price}
            onChange={handleChange}
            placeholder="Ticket Price"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
          />
          <input
            name="total_seats"
            type="number"
            min="0"
            required
            value={form.total_seats}
            onChange={handleChange}
            placeholder="Total Seats"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              {editingId ? 'Save Changes' : 'Create Event'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-md bg-slate-100 px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>

      <div className="space-y-3">
        <h3 className="text-base font-semibold text-slate-800">
          Manage Events
        </h3>
        {events.map((ev) => (
          <div
            key={ev.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div>
              <p className="font-medium text-slate-900">
                {ev.name}{' '}
                <span className="text-xs text-slate-500">({ev.event_code})</span>
              </p>
              <p className="text-xs text-slate-500">
                {ev.seats_available} / {ev.total_seats} seats · $
                {Number(ev.ticket_price).toFixed(2)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                min="1"
                placeholder="+Seats"
                value={seatInputs[ev.id] || ''}
                onChange={(e) =>
                  setSeatInputs((prev) => ({
                    ...prev,
                    [ev.id]: e.target.value,
                  }))
                }
                className="w-20 rounded-md border border-slate-300 px-2 py-1 text-sm"
              />
              <button
                type="button"
                onClick={() => handleAddSeats(ev.id)}
                className="rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700"
              >
                Add Seats
              </button>
              <button
                type="button"
                onClick={() => startEdit(ev)}
                className="rounded-md bg-amber-500 px-3 py-1 text-xs font-medium text-white hover:bg-amber-600"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(ev.id)}
                className="rounded-md bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
