import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import HomePage from '../pages/HomePage';

const sampleEvents = Array.from({ length: 12 }, (_, idx) => ({
  id: idx + 1,
  event_code: `IND-EVT-${idx + 1}`,
  name: idx === 0 ? 'Mumbai Indie Music Festival' : `Event ${idx + 1}`,
  venue:
    idx === 0
      ? 'NCPA Tata Theatre, Mumbai, Maharashtra'
      : idx === 1
        ? 'Tagore Memorial Hall, Ahmedabad, Gujarat'
        : `Auditorium ${idx + 1}, Pune, Maharashtra`,
  category: idx % 2 === 0 ? 'Music' : 'Technology',
  event_datetime: new Date(Date.now() + (idx + 1) * 86400000).toISOString(),
  ticket_price: String(499 + idx * 100),
  total_seats: 200,
  seats_available: 100,
}));

function renderHome(props = {}) {
  const defaultProps = {
    events: sampleEvents,
    allEvents: sampleEvents,
    loading: false,
    error: '',
    isFiltered: false,
    onSearch: vi.fn(),
    onResetSearch: vi.fn(),
    ...props,
  };

  return {
    ...render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<HomePage {...defaultProps} />} />
          <Route path="/events/:id" element={<div>Event Details Route</div>} />
        </Routes>
      </MemoryRouter>
    ),
    props: defaultProps,
  };
}

describe('HomePage Discovery, Search Modal & City Exploration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders prominent search bar, Top 10 Events Right Now (capped at 10), and Explore Events in Your City', () => {
    renderHome();

    expect(
      screen.getByPlaceholderText(/search events, concerts, movies, comedy shows/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /top 10 events right now/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /explore events in your city/i })
    ).toBeInTheDocument();

    const topSection = screen
      .getByRole('heading', { name: /top 10 events right now/i })
      .closest('section');
    const cards = within(topSection).getAllByRole('article');
    expect(cards).toHaveLength(10);
  });

  it('opens search modal on search bar click, submits filters, and closes via Escape, close button, and backdrop', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    renderHome({ onSearch });

    const searchTrigger = screen.getByPlaceholderText(
      /search events, concerts, movies, comedy shows/i
    );

    // Open & close with close button
    await user.click(searchTrigger);
    expect(screen.getByRole('dialog', { name: /search events/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /close search/i }));
    expect(screen.queryByRole('dialog', { name: /search events/i })).not.toBeInTheDocument();

    // Open & close with Escape
    await user.click(searchTrigger);
    expect(screen.getByRole('dialog', { name: /search events/i })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: /search events/i })).not.toBeInTheDocument();

    // Open & close with backdrop
    await user.click(searchTrigger);
    await user.click(screen.getByTestId('search-modal-backdrop'));
    expect(screen.queryByRole('dialog', { name: /search events/i })).not.toBeInTheDocument();

    // Open & submit keyword, category, date, and city filters
    await user.click(searchTrigger);
    const modal = screen.getByRole('dialog', { name: /search events/i });
    await user.type(within(modal).getByLabelText(/keyword/i), 'Mumbai');
    await user.selectOptions(within(modal).getByLabelText(/event type/i), 'Music');
    await user.selectOptions(within(modal).getByLabelText(/city/i), 'Mumbai');
    await user.type(within(modal).getByLabelText(/from date/i), '2027-01-01');
    await user.click(within(modal).getByRole('button', { name: /search events/i }));

    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({
        q: 'Mumbai',
        category: 'Music',
        city: 'Mumbai',
        startDate: '2027-01-01',
      })
    );
    expect(screen.queryByRole('dialog', { name: /search events/i })).not.toBeInTheDocument();
  });

  it('navigates to /events/:id when clicking an event card and shows empty state when no events exist', async () => {
    const user = userEvent.setup();
    renderHome();

    const firstCardLink = screen.getAllByRole('link', {
      name: /mumbai indie music festival/i,
    })[0];
    await user.click(firstCardLink);
    expect(screen.getByText('Event Details Route')).toBeInTheDocument();
  });

  it('shows empty state when no upcoming events exist', () => {
    renderHome({ events: [], allEvents: [] });
    expect(
      screen.getAllByText(/no upcoming events available/i).length
    ).toBeGreaterThan(0);
  });

  it('supports geolocation permission granted to detect city and display city events', async () => {
    const mockGetCurrentPosition = vi.fn((success) =>
      success({ coords: { latitude: 19.076, longitude: 72.8777 } })
    );
    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition: mockGetCurrentPosition },
      configurable: true,
    });
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ address: { city: 'Mumbai' } }),
    });

    const user = userEvent.setup();
    renderHome();

    await user.click(screen.getByRole('button', { name: /use my location/i }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /explore events in mumbai/i })
      ).toBeInTheDocument();
    });
  });

  it('falls back gracefully to manual city selection when geolocation permission is denied', async () => {
    const mockGetCurrentPosition = vi.fn((_, error) =>
      error({ code: 1, message: 'User denied Geolocation' })
    );
    Object.defineProperty(navigator, 'geolocation', {
      value: { getCurrentPosition: mockGetCurrentPosition },
      configurable: true,
    });

    const user = userEvent.setup();
    renderHome();

    await user.click(screen.getByRole('button', { name: /use my location/i }));
    expect(
      await screen.findByText(/location access was denied or unavailable/i)
    ).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/choose city/i), 'Ahmedabad');
    const cityHeading = screen.getByRole('heading', {
      name: /explore events in ahmedabad/i,
    });
    expect(cityHeading).toBeInTheDocument();
    const citySection = cityHeading.closest('section');
    expect(within(citySection).getByText('Event 2')).toBeInTheDocument();
    expect(within(citySection).queryByText('Mumbai Indie Music Festival')).not.toBeInTheDocument();
  });
});
