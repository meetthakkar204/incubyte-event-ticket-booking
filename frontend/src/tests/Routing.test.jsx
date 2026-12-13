import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import App from '../App';

describe('SPA Routing & Vercel Configuration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ events: [] }),
    });
  });

  it('configures frontend/vercel.json to rewrite nested routes to /index.html', () => {
    const vercelConfigPath = path.resolve(process.cwd(), 'vercel.json');
    const config = JSON.parse(fs.readFileSync(vercelConfigPath, 'utf8'));
    expect(config.rewrites).toEqual([
      { source: '/(.*)', destination: '/index.html' },
    ]);
  });

  it('loads /contact directly without crashing', async () => {
    window.history.pushState({}, '', '/contact');
    render(<App />);
    expect(
      await screen.findByRole('heading', { name: /contact us/i })
    ).toBeInTheDocument();
  });

  it('renders NotFoundPage (404) for unknown routes', async () => {
    window.history.pushState({}, '', '/some/unknown/nested/route');
    render(<App />);
    expect(
      await screen.findByRole('heading', { name: /page not found/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to home/i })).toBeInTheDocument();
  });
});
