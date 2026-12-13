import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';
import { apiRequest, getToken, setToken } from './api/client';
import Navbar from './components/Navbar';
import AdminPanel from './components/AdminPanel';
import HomePage from './pages/HomePage';
import CheckoutPage from './pages/CheckoutPage';
import AuthPage from './pages/AuthPage';
import MyBookingsPage from './pages/MyBookingsPage';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved && getToken() ? JSON.parse(saved) : null;
  });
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
  }

  function refreshAll() {
    loadEvents();
    if (user) loadBookings();
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen overflow-x-hidden bg-[#F8FAFC] text-[#1C2B3A]">
        <Navbar user={user} onLogout={handleLogout} />

        <main className="mx-auto max-w-6xl px-4 py-6">
          {error && (
            <div className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  events={events}
                  onSearch={handleSearch}
                  onResetSearch={loadEvents}
                />
              }
            />
            <Route
              path="/events/:id/book"
              element={
                <CheckoutPage
                  events={events}
                  user={user}
                  onBooked={refreshAll}
                />
              }
            />
            <Route
              path="/login"
              element={
                <AuthPage
                  initialMode="login"
                  onAuthSuccess={handleAuthSuccess}
                />
              }
            />
            <Route
              path="/register"
              element={
                <AuthPage
                  initialMode="register"
                  onAuthSuccess={handleAuthSuccess}
                />
              }
            />
            <Route
              path="/my-bookings"
              element={
                user ? (
                  <MyBookingsPage
                    bookings={bookings}
                    onCancelled={refreshAll}
                  />
                ) : (
                  <Navigate to="/login?redirect=/my-bookings" replace />
                )
              }
            />
            <Route
              path="/admin"
              element={
                !user ? (
                  <Navigate to="/login?redirect=/admin" replace />
                ) : user.role === 'admin' ? (
                  <AdminPanel events={events} onChanged={refreshAll} />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
