import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider, useTheme } from '../context/ThemeContext';

function ThemeProbe() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme-mode">{theme}</span>
      <span data-testid="resolved-theme">{resolvedTheme}</span>
      <button type="button" onClick={() => setTheme('light')}>
        Light
      </button>
      <button type="button" onClick={() => setTheme('dark')}>
        Dark
      </button>
      <button type="button" onClick={() => setTheme('system')}>
        System
      </button>
    </div>
  );
}

describe('ThemeProvider', () => {
  let changeListeners;
  let prefersDark;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    changeListeners = [];
    prefersDark = false;

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: query === '(prefers-color-scheme: dark)' ? prefersDark : false,
        media: query,
        addEventListener: (_, cb) => changeListeners.push(cb),
        removeEventListener: (_, cb) => {
          changeListeners = changeListeners.filter((fn) => fn !== cb);
        },
      })),
    });
  });

  it('defaults to system mode and follows OS dark mode changes', () => {
    prefersDark = true;
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-mode')).toHaveTextContent('system');
    expect(screen.getByTestId('resolved-theme')).toHaveTextContent('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    // Simulate OS switching back to light
    prefersDark = false;
    act(() => {
      changeListeners.forEach((cb) => cb({ matches: false }));
    });
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('persists explicit light/dark choices in localStorage', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    await user.click(screen.getByRole('button', { name: 'Dark' }));
    expect(localStorage.getItem('ticketsetu-theme')).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Light' }));
    expect(localStorage.getItem('ticketsetu-theme')).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
