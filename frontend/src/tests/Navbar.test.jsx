import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Navbar from '../components/Navbar';

function renderNavbar({
  initialEntries = ['/'],
  user = null,
  onLogout = vi.fn(),
} = {}) {
  return {
    onLogout,
    ...render(
      <MemoryRouter initialEntries={initialEntries}>
        <Navbar user={user} onLogout={onLogout} />
        <Routes>
          <Route path="/" element={<div>Home Route</div>} />
          <Route path="/login" element={<div>Login Route</div>} />
          <Route path="/register" element={<div>Register Route</div>} />
          <Route path="/my-bookings" element={<div>My Bookings Route</div>} />
          <Route path="/account" element={<div>Account Route</div>} />
          <Route path="/contact" element={<div>Contact Route</div>} />
          <Route path="/admin" element={<div>Admin Route</div>} />
        </Routes>
      </MemoryRouter>
    ),
  };
}

describe('Navbar & Right-Side App Drawer', () => {
  it('hides Events link on auth pages (/login) and shows Sign In, Register, and menu button', () => {
    renderNavbar({ initialEntries: ['/login'], user: null });

    const header = screen.getByRole('banner');
    expect(
      within(header).queryByRole('link', { name: /events/i })
    ).not.toBeInTheDocument();
    expect(within(header).getByRole('link', { name: /sign in/i })).toBeInTheDocument();
    expect(within(header).getByRole('link', { name: /register/i })).toBeInTheDocument();
    expect(
      within(header).getByRole('button', { name: /open navigation menu/i })
    ).toBeInTheDocument();
  });

  it('keeps Logout absent from top navbar and places Logout inside the right-side drawer', async () => {
    const user = userEvent.setup();
    renderNavbar({
      user: { id: 1, name: 'Aarav', email: 'aarav@example.com', role: 'user' },
    });

    const header = screen.getByRole('banner');
    expect(
      within(header).queryByRole('button', { name: /logout/i })
    ).not.toBeInTheDocument();

    await user.click(
      within(header).getByRole('button', { name: /open navigation menu/i })
    );

    const drawer = screen.getByRole('dialog');
    expect(drawer).toBeInTheDocument();
    expect(within(drawer).getByText('Aarav')).toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: /logout/i })).toBeInTheDocument();
  });

  it('closes the drawer via close button, backdrop click, and Escape key', async () => {
    const user = userEvent.setup();
    renderNavbar({
      user: { id: 1, name: 'Aarav', email: 'aarav@example.com', role: 'user' },
    });

    const openBtn = screen.getByRole('button', { name: /open navigation menu/i });

    // Close via close button
    await user.click(openBtn);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /close navigation menu/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Close via backdrop click
    await user.click(openBtn);
    await user.click(screen.getByTestId('drawer-backdrop'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Close via Escape key
    await user.click(openBtn);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders buyer links (Home / Events, Account, My Bookings, Contact Us, Logout) and navigates cleanly', async () => {
    const user = userEvent.setup();
    const { onLogout } = renderNavbar({
      user: { id: 1, name: 'Aarav', email: 'aarav@example.com', role: 'user' },
    });

    const openBtn = screen.getByRole('button', { name: /open navigation menu/i });

    // My Bookings
    await user.click(openBtn);
    let drawer = screen.getByRole('dialog');
    expect(
      within(drawer).queryByRole('link', { name: /admin console/i })
    ).not.toBeInTheDocument();
    await user.click(within(drawer).getByRole('link', { name: /my bookings/i }));
    expect(screen.getByText('My Bookings Route')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Account
    await user.click(openBtn);
    drawer = screen.getByRole('dialog');
    await user.click(within(drawer).getByRole('link', { name: /account/i }));
    expect(screen.getByText('Account Route')).toBeInTheDocument();

    // Contact Us
    await user.click(openBtn);
    drawer = screen.getByRole('dialog');
    await user.click(within(drawer).getByRole('link', { name: /contact us/i }));
    expect(screen.getByText('Contact Route')).toBeInTheDocument();

    // Logout
    await user.click(openBtn);
    drawer = screen.getByRole('dialog');
    await user.click(within(drawer).getByRole('button', { name: /logout/i }));
    expect(onLogout).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Login Route')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders admin links (Home / Events, Account, Admin Console, Contact Us, Logout) for admin role', async () => {
    const user = userEvent.setup();
    renderNavbar({
      user: { id: 2, name: 'Admin', email: 'admin@ticketsetu.in', role: 'admin' },
    });

    await user.click(
      screen.getByRole('button', { name: /open navigation menu/i })
    );
    const drawer = screen.getByRole('dialog');

    expect(within(drawer).getByRole('link', { name: /home \/ explore events/i })).toBeInTheDocument();
    expect(within(drawer).getByRole('link', { name: /account/i })).toBeInTheDocument();
    expect(within(drawer).getByRole('link', { name: /admin console/i })).toBeInTheDocument();
    expect(within(drawer).getByRole('link', { name: /contact us/i })).toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: /logout/i })).toBeInTheDocument();
    expect(
      within(drawer).queryByRole('link', { name: /my bookings/i })
    ).not.toBeInTheDocument();
  });
});
