import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AuthPage from '../pages/AuthPage';

function renderAuth(initialEntries = ['/login'], onAuthSuccess = vi.fn()) {
  const mode = initialEntries[0].startsWith('/register') ? 'register' : 'login';
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route
          path="/login"
          element={<AuthPage initialMode={mode} onAuthSuccess={onAuthSuccess} />}
        />
        <Route
          path="/register"
          element={<AuthPage initialMode={mode} onAuthSuccess={onAuthSuccess} />}
        />
        <Route path="/" element={<div>Home Page</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('AuthPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('validates Indian phone number on registration', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderAuth(['/register']);

    await user.type(screen.getByLabelText(/^name$/i), 'Aarav Patel');
    await user.type(screen.getByLabelText(/email/i), 'aarav@example.com');
    await user.type(screen.getByLabelText(/phone number/i), '5123456789');
    await user.type(screen.getByLabelText(/^password$/i), 'Secret@123');
    await user.type(screen.getByLabelText(/confirm password/i), 'Secret@123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(
      await screen.findByText(/valid 10-digit indian mobile number/i)
    ).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('shows clear error when confirm password does not match', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderAuth(['/register']);

    await user.type(screen.getByLabelText(/^name$/i), 'Aarav Patel');
    await user.type(screen.getByLabelText(/email/i), 'aarav@example.com');
    await user.type(screen.getByLabelText(/phone number/i), '9876543210');
    await user.type(screen.getByLabelText(/^password$/i), 'Secret@123');
    await user.type(screen.getByLabelText(/confirm password/i), 'Different@123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('registers with phone number and never sends confirmPassword to backend', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        user: {
          id: 1,
          name: 'Aarav Patel',
          email: 'aarav@example.com',
          phone: '9876543210',
          role: 'user',
        },
      }),
    });

    renderAuth(['/register']);

    await user.type(screen.getByLabelText(/^name$/i), 'Aarav Patel');
    await user.type(screen.getByLabelText(/email/i), 'aarav@example.com');
    await user.type(screen.getByLabelText(/phone number/i), '+91 9876543210');
    await user.type(screen.getByLabelText(/^password$/i), 'Secret@123');
    await user.type(screen.getByLabelText(/confirm password/i), 'Secret@123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(
      await screen.findByText(/account created/i)
    ).toBeInTheDocument();

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const sentBody = JSON.parse(fetchSpy.mock.calls[0][1].body);
    expect(sentBody.phone).toBe('9876543210');
    expect(sentBody.confirmPassword).toBeUndefined();
  });

  it('stops login loading state on API error and allows retry', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'Invalid email or password' }),
    });

    renderAuth(['/login']);

    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(
      await screen.findByText(/invalid email or password/i)
    ).toBeInTheDocument();
    const btn = screen.getByRole('button', { name: /sign in/i });
    expect(btn).not.toBeDisabled();
  });

  it('stops login loading state on network failure and prevents duplicate submits while loading', async () => {
    const user = userEvent.setup();
    let rejectFetch;
    const fetchPromise = new Promise((_, reject) => {
      rejectFetch = reject;
    });
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockReturnValueOnce(fetchPromise);

    renderAuth(['/login']);

    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Secret@123');

    const submitBtn = screen.getByRole('button', { name: /sign in/i });
    await user.click(submitBtn);

    expect(submitBtn).toBeDisabled();
    await user.click(submitBtn);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    rejectFetch(new Error('Network error'));

    expect(await screen.findByText(/network error/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /sign in/i })).not.toBeDisabled();
    });
  });

  it('redirects buyer to home after successful login and stops loading', async () => {
    const user = userEvent.setup();
    const onAuthSuccess = vi.fn();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        token: 'jwt-token-123',
        user: { id: 1, name: 'Aarav', email: 'aarav@example.com', role: 'user' },
      }),
    });

    renderAuth(['/login'], onAuthSuccess);

    await user.type(screen.getByLabelText(/email/i), 'aarav@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Secret@123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Home Page')).toBeInTheDocument();
    expect(onAuthSuccess).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('token')).toBe('jwt-token-123');
  });
});
