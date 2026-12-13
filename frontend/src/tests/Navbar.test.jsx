import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../components/Navbar';

describe('Navbar', () => {
  it('hides Events link on auth pages (/login and /register) and displays Sign In and Register', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Navbar user={null} onLogout={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.queryByRole('link', { name: /^events$/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /register/i })).toBeInTheDocument();
  });

  it('shows Events, My Bookings, and Logout when user is authenticated', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Navbar
          user={{ id: 1, name: 'Aarav', role: 'user' }}
          onLogout={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(screen.getAllByRole('link', { name: /^events$/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /my bookings/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument();
  });
});
