import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import HomePage from '../pages/HomePage';

const sampleEvents = [
  {
    id: 1,
    event_code: 'IND-AMD-01',
    name: 'Sabarmati Tech Summit 2027',
    venue: 'Tagore Memorial Hall, Ahmedabad, Gujarat',
    category: 'Technology',
    event_datetime: '2027-01-15T10:00:00+05:30',
    ticket_price: '999',
    total_seats: 250,
    seats_available: 120,
  },
  {
    id: 2,
    event_code: 'IND-MUM-04',
    name: 'Mumbai Indie Music Festival',
    venue: 'NCPA Tata Theatre, Mumbai, Maharashtra',
    category: 'Music',
    event_datetime: '2027-02-02T18:30:00+05:30',
    ticket_price: '1999',
    total_seats: 300,
    seats_available: 45,
  },
  {
    id: 3,
    event_code: 'IND-PUN-05',
    name: 'Pune Stand-Up Comedy Night',
    venue: 'Bal Gandharva Rang Mandir, Pune, Maharashtra',
    category: 'Comedy',
    event_datetime: '2027-02-06T20:00:00+05:30',
    ticket_price: '499',
    total_seats: 200,
    seats_available: 80,
  },
];

function renderHome(props = {}) {
  const defaultProps = {
    events: sampleEvents,
    allEvents: sampleEvents,
    loading: false,
    error: '',
    onSearch: vi.fn(),
    onResetSearch: vi.fn(),
    ...props,
  };

  return {
    ...render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<HomePage {...defaultProps} />} />
          <Route
            path="/events/:id/book"
            element={<div>Booking Route Reached</div>}
          />
        </Routes>
      </MemoryRouter>
    ),
    props: defaultProps,
  };
}

describe('HomePage Discovery & Search', () => {
  it('renders hero headline, supporting text, and main search bar', () => {
    renderHome();

    expect(
      screen.getByRole('heading', { name: /find your next experience/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/discover events, book your seats, and make unforgettable memories/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/search events/i)).toBeInTheDocument();
  });

  it('supports searching by event name, venue, and category via main search bar and clearing search', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const onResetSearch = vi.fn();
    renderHome({ onSearch, onResetSearch });

    const searchInput = screen.getByLabelText(/search events/i);
    await user.type(searchInput, 'Mumbai');
    await user.click(screen.getByRole('button', { name: /^search$/i }));

    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({ q: 'Mumbai' })
    );

    const clearBtn = screen.getByRole('button', { name: /clear search/i });
    await user.click(clearBtn);
    expect(searchInput).toHaveValue('');
    expect(onResetSearch).toHaveBeenCalled();
  });

  it('keeps Advanced Filters closed by default and toggles open/closed with all filter controls', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const onResetSearch = vi.fn();
    renderHome({ onSearch, onResetSearch });

    const toggleBtn = screen.getByRole('button', { name: /advanced filters/i });
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByLabelText(/^state$/i)).not.toBeInTheDocument();

    await user.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');

    await user.selectOptions(screen.getByLabelText(/^state$/i), 'Maharashtra');
    await user.selectOptions(screen.getByLabelText(/^city$/i), 'Mumbai');
    await user.type(screen.getByLabelText(/min price/i), '500');
    await user.type(screen.getByLabelText(/max price/i), '2500');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({
        state: 'Maharashtra',
        city: 'Mumbai',
        minPrice: '500',
        maxPrice: '2500',
      })
    );

    await user.click(screen.getByRole('button', { name: /^reset$/i }));
    expect(onResetSearch).toHaveBeenCalled();
  });

  it('renders Explore by Category from actual events and filters/clears category selection', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const onResetSearch = vi.fn();
    renderHome({ onSearch, onResetSearch });

    expect(
      screen.getByRole('heading', { name: /explore by category/i })
    ).toBeInTheDocument();

    const musicChip = screen.getByRole('button', { name: /music/i });
    await user.click(musicChip);

    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({ category: 'Music' })
    );

    const clearCategoryBtn = screen.getByRole('button', {
      name: /clear category/i,
    });
    await user.click(clearCategoryBtn);
    expect(onResetSearch).toHaveBeenCalled();
  });

  it('renders Upcoming Events, supports View All Events, and navigates on Select Tickets', async () => {
    const user = userEvent.setup();
    const onResetSearch = vi.fn();
    renderHome({ onResetSearch });

    expect(
      screen.getByRole('heading', { name: /upcoming events/i })
    ).toBeInTheDocument();
    expect(screen.getByText('Sabarmati Tech Summit 2027')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /view all events/i }));
    expect(onResetSearch).toHaveBeenCalled();

    const selectButtons = screen.getAllByRole('button', {
      name: /select tickets/i,
    });
    await user.click(selectButtons[0]);
    expect(screen.getByText('Booking Route Reached')).toBeInTheDocument();
  });

  it('handles empty event list, loading state, and API errors cleanly', () => {
    const { rerender } = render(
      <MemoryRouter>
        <HomePage
          events={[]}
          allEvents={[]}
          loading={true}
          error=""
          onSearch={vi.fn()}
          onResetSearch={vi.fn()}
        />
      </MemoryRouter>
    );
    expect(screen.getByText(/loading events/i)).toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <HomePage
          events={[]}
          allEvents={sampleEvents}
          loading={false}
          error=""
          onSearch={vi.fn()}
          onResetSearch={vi.fn()}
        />
      </MemoryRouter>
    );
    expect(
      screen.getByText(/no upcoming events match your search/i)
    ).toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <HomePage
          events={[]}
          allEvents={[]}
          loading={false}
          error="Failed to load events"
          onSearch={vi.fn()}
          onResetSearch={vi.fn()}
        />
      </MemoryRouter>
    );
    expect(screen.getByText(/failed to load events/i)).toBeInTheDocument();
  });
});
