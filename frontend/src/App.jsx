import { useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from './api/client';
import AuthPanel from './components/AuthPanel';
import EventsDashboard from './components/EventsDashboard';
import MyBookings from './components/MyBookings';
import AdminPanel from './components/AdminPanel';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved && getToken() ? JSON.parse(saved) : null;
  });
  const [tab, setTab] = useState('events');
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  async function loadEvents() {
    try {
      const data = await apiRequest('/api/events');
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadBookings() {
    if (!getToken()) {
      setBookings([]);
      return;
    }
    try {
      const data = await apiRequest('/api/bookings/me');
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSearch(filters) {
    setError('');
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        params.set(key, value);
      }
    });
    const queryString = params.toString();
    try {
      const path = queryString
        ? `/api/events/search?${queryString}`
        : '/api/events';
      const data = await apiRequest(path);
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    if (user) {
      loadBookings();
    } else {
      setBookings([]);
    }
  }, [user]);

  function handleAuthSuccess(loggedInUser) {
    localStorage.setItem('user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
  }

  function handleLogout() {
    setToken(null);
    localStorage.removeItem('user');
    setUser(null);
    setTab('events');
  }

  function refreshAll() {
    loadEvents();
    if (user) loadBookings();
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <h1 className="text-xl font-bold text-slate-900">
            Event Ticket Booking
          </h1>
          <nav className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('events')}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                tab === 'events'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Events
            </button>
            {user && (
              <button
                type="button"
                onClick={() => setTab('bookings')}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                  tab === 'bookings'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                My Bookings
              </button>
            )}
            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => setTab('admin')}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                  tab === 'admin'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Admin
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
        <AuthPanel
          user={user}
          onAuthSuccess={handleAuthSuccess}
          onLogout={handleLogout}
        />

        {error && (
          <div className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        {tab === 'events' && (
          <EventsDashboard
            events={events}
            user={user}
            onSearch={handleSearch}
            onResetSearch={loadEvents}
            onBooked={refreshAll}
          />
        )}

        {tab === 'bookings' && user && (
          <MyBookings bookings={bookings} onCancelled={refreshAll} />
        )}

        {tab === 'admin' && user?.role === 'admin' && (
          <AdminPanel events={events} onChanged={refreshAll} />
        )}
      </main>
    </div>
  );
}
