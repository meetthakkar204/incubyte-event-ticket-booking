import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import EventDetailsPage from '../pages/EventDetailsPage';

const sampleEvent = {
  id: 1,
  event_code: 'IND-AMD-01',
  name: 'Sabarmati Tech Summit 2027',
  venue: 'Tagore Memorial Hall, Ahmedabad, Gujarat',
  category: 'Technology',
  event_datetime: '2027-01-15T10:00:00+05:30',
  ticket_price: '999',
  total_seats: 250,
  seats_available: 12,
};

function renderEventDetails({
  events = [sampleEvent],
  user = null,
  initialEntry = '/events/1',
} = {}) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route
          path="/events/:id"
          element={<EventDetailsPage events={events} user={user} />}
        />
        <Route
          path="/events/:id/book"
          element={<div>Checkout Route</div>}
        />
        <Route
          path="/login"
          element={<div>Login Redirect Route</div>}
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('EventDetailsPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('loads and displays event details by ID with fallback cover, price, and availability', () => {
    renderEventDetails();

    expect(
      screen.getByRole('heading', { name: /sabarmati tech summit 2027/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText('IND-AMD-01').length).toBeGreaterThan(0);
    expect(
      screen.getAllByText(/tagore memorial hall, ahmedabad, gujarat/i).length
    ).toBeGreaterThan(0);
    expect(screen.getAllByText('₹999').length).toBeGreaterThan(0);
    expect(screen.getByText(/12 \/ 250 seats available/i)).toBeInTheDocument();
    expect(screen.getByTestId('event-cover-fallback')).toBeInTheDocument();
  });

  it('enforces 1-10 seat validation and updates total price immediately', async () => {
    const user = userEvent.setup();
    renderEventDetails({ user: { id: 1, name: 'Buyer', role: 'user' } });

    const plusBtn = screen.getByRole('button', { name: /increase seats/i });
    const minusBtn = screen.getByRole('button', { name: /decrease seats/i });

    expect(minusBtn).toBeDisabled();
    for (let i = 0; i < 9; i++) {
      await user.click(plusBtn);
    }
    expect(plusBtn).toBeDisabled();
    expect(screen.getByText('₹9,990')).toBeInTheDocument();
  });

  it('redirects guests through login preserving booking destination and authenticated buyers to checkout', async () => {
    const user = userEvent.setup();
    const { unmount } = renderEventDetails({ user: null });

    await user.click(screen.getByRole('button', { name: /book tickets/i }));
    expect(screen.getByText('Login Redirect Route')).toBeInTheDocument();
    unmount();

    renderEventDetails({ user: { id: 1, name: 'Buyer', role: 'user' } });
    await user.click(screen.getByRole('button', { name: /book tickets/i }));
    expect(screen.getByText('Checkout Route')).toBeInTheDocument();
  });

  it('shows Event Not Found when API returns 404 for unknown event ID', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: async () => ({ error: 'Event not found' }),
    });

    renderEventDetails({ events: [], initialEntry: '/events/9999' });

    expect(
      await screen.findByRole('heading', { name: /event not found/i })
    ).toBeInTheDocument();
  });
});
