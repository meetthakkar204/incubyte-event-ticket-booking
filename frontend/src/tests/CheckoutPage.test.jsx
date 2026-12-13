import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import CheckoutPage from '../pages/CheckoutPage';

const sampleEvent = {
  id: 1,
  event_code: 'IND-AMD-01',
  name: 'Sabarmati Tech Summit 2027',
  venue: 'Tagore Memorial Hall, Ahmedabad, Gujarat',
  category: 'Technology',
  event_datetime: '2027-01-15T10:00:00+05:30',
  ticket_price: '500',
  total_seats: 100,
  seats_available: 15,
};

function renderCheckout(event = sampleEvent, initialEntry = '/events/1/book') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route
          path="/events/:id/book"
          element={
            <CheckoutPage
              events={[event]}
              user={{ id: 1, name: 'Buyer', role: 'user' }}
              onBooked={vi.fn()}
            />
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('CheckoutPage', () => {
  it('displays "No. of Seats" label, updates total price immediately, and enforces min 1 and max 10 seats', async () => {
    const user = userEvent.setup();
    renderCheckout();

    expect(screen.getByText(/no\. of seats/i)).toBeInTheDocument();
    expect(screen.queryByText(/select quantity/i)).not.toBeInTheDocument();

    const minusBtn = screen.getByRole('button', { name: /decrease seats/i });
    const plusBtn = screen.getByRole('button', { name: /increase seats/i });

    expect(minusBtn).toBeDisabled();
    expect(screen.getByText('₹500 × 1')).toBeInTheDocument();

    for (let i = 0; i < 9; i++) {
      await user.click(plusBtn);
    }

    expect(screen.getByText('₹500 × 10')).toBeInTheDocument();
    expect(screen.getByText('₹5,000')).toBeInTheDocument();
    expect(plusBtn).toBeDisabled();
    expect(
      screen.getByText(/maximum 10 seats allowed per booking/i)
    ).toBeInTheDocument();
  });

  it('caps seats at seats_available when fewer than 10 seats remain', async () => {
    const user = userEvent.setup();
    renderCheckout({ ...sampleEvent, seats_available: 3 });

    const plusBtn = screen.getByRole('button', { name: /increase seats/i });
    await user.click(plusBtn);
    await user.click(plusBtn);

    expect(screen.getByText('₹500 × 3')).toBeInTheDocument();
    expect(plusBtn).toBeDisabled();
    expect(
      screen.getByText(/only 3 seats available for this event/i)
    ).toBeInTheDocument();
  });

  it('shows validation message if URL query requests more than 10 seats', () => {
    renderCheckout(sampleEvent, '/events/1/book?tickets=11');
    expect(
      screen.getByText(/maximum 10 seats allowed per booking/i)
    ).toBeInTheDocument();
    expect(screen.getByText('₹500 × 10')).toBeInTheDocument();
  });
});
