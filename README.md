# TicketSetu — Event Ticket Booking System

A full-stack Event Ticket Booking System built with **Node.js**, **Express**, **PostgreSQL (Supabase)**, **React**, **Vite**, and **Tailwind CSS**, developed using Test-Driven Development (TDD).

## Live Deployment

- **Frontend Application:** https://ticketsetu-gilt.vercel.app
- **Backend API:** https://ticketsetu-backend.vercel.app
- **GitHub Repository:** https://github.com/meetthakkar204/incubyte-event-ticket-booking

## Technology Stack & Architecture

- **Frontend (`frontend/`):** React 19, Vite, React Router DOM (`BrowserRouter`), Tailwind CSS v4 (class-based `dark:` variant), Vitest + React Testing Library.
- **Backend (`backend/`):** Node.js, Express 5, `pg` (node-postgres with parameterized SQL & explicit row-level transactions), `bcrypt`, `jsonwebtoken`, Jest + Supertest.
- **Database:** Supabase PostgreSQL (`users`, `events`, `bookings` tables with foreign keys and `CHECK` constraints).
- **Deployment:** `backend/` and `frontend/` are deployed as separate Vercel projects. `VITE_API_URL` in the frontend Vercel project points to `https://ticketsetu-backend.vercel.app`. [frontend/vercel.json](./frontend/vercel.json) rewrites all SPA routes (`/(.*)`) to `/index.html` so refreshing nested routes never returns a 404.

## Features & Business Rules

- **Homepage Event Discovery & Search Modal:**
  - Clean page structure: **Header** → **Main Event Search Bar** → **Explore Events** (*Top 10 Events Right Now* + *Explore Events in Your City*) → **Footer**.
  - Clicking the prominent search bar (`"Search events, concerts, movies, comedy shows..."`) opens an accessible **Search Modal** supporting keyword (`q` across event name, venue, or category), Event Type/Category, State (all 28 Indian States + 8 Union Territories), City, Date Range (`startDate` / `endDate`), Price Range (`₹`), and Sorting, with input validation and `Escape`/backdrop/close button support.
  - **Top 10 Events Right Now:** Uses an honest, deterministic rule selecting up to the **10 soonest upcoming real events** (`ORDER BY event_datetime ASC`) from the database/API—no invented events or fake popularity rankings.
  - **Explore Events in Your City:** Explains why location access is helpful before requesting browser geolocation; on permission grant, reverse-geocodes via OpenStreetMap Nominatim (without storing precise coordinates) to filter city events; on denial or unavailability, provides a clean manual city dropdown fallback.
- **Individual Event Details Page (`/events/:id`):**
  - Clicking any event card opens its dedicated event details page (`GET /api/events/:id` with state/list fallback), featuring a two-column desktop / single-column mobile layout, category-themed `EventCover` fallback poster when no `cover_image` is present, schedule & venue details, cancellation policy summary, and an interactive **Booking Panel** (`No. of Seats` 1–10, immediate `₹` total price, and **Book Tickets** redirecting guests through `/login?redirect=/events/:id/book&tickets=...`).
- **Right-Side Application Drawer & Navigation:**
  - Single-row responsive top navbar with the **TicketSetu** logo, theme toggle, guest `Sign In` / `Register` links, and an accessible **"Open navigation menu"** button (no permanent Logout button in the top navbar).
  - Slide-in right-side drawer with backdrop, close button, `Escape` closing, body scroll lock, appearance switcher, and role-based links:
    - **Buyers:** Home / Explore Events (`/`), Account (`/account`), My Bookings (`/my-bookings`), Contact Us (`/contact`), and Logout.
    - **Admins:** Home / Explore Events (`/`), Account (`/account`), Admin Console (`/admin`), Contact Us (`/contact`), and Logout.
    - **Guests:** Home / Explore Events (`/`), Sign In (`/login`), Register (`/register`), and Contact Us (`/contact`).
  - Includes a dedicated **404 Page Not Found** view (`*`) for unknown routes.
- **Light, Dark & System Theme System:**
  - Supports **Light**, **Dark**, and **System** (default) modes via `ThemeContext` and `prefers-color-scheme`, persisted in `localStorage` (`ticketsetu-theme`), with an inline script in `frontend/index.html` to prevent a flash of the wrong theme on load.
- **Authentication & Registration:**
  - Public registration (`POST /api/auth/register`) requires `name`, `email`, **Phone Number** (validated as a 10-digit Indian mobile number starting with `6–9`), and `password` (min 6 characters). **Confirm Password** is validated client-side only and never sent or stored.
  - Public registration always assigns `role = 'user'`, ignoring any client-supplied `role`.
  - Login (`POST /api/auth/login`) uses `bcrypt.compare` and JWT, prevents duplicate submits while loading, and enforces a 15-second `AbortController` timeout.
- **Transactional Ticket Booking, Cancellation & Admin Management:**
  - `POST /api/events/:id/book` enforces whole integers `1 <= tickets <= 10` on both frontend and backend inside an explicit PostgreSQL transaction (`BEGIN` / `SELECT ... FOR UPDATE` / `COMMIT` / `ROLLBACK`).
  - `POST /api/bookings/:id/cancel` verifies booking ownership (`403`), prevents cancelling started events (`400`) or already-cancelled bookings (`409`), and restores `seats_available` transactionally.
  - Admin Console (`/admin`, protected by `authenticate` and `requireAdmin`) supports creating, editing, deleting events (rejecting past dates with `400` and duplicate `event_code` with `409`), and adding seats (`POST /api/events/:id/add-seats`).

## API Endpoints

### Auth
- `POST /api/auth/register` — Register a new buyer (`name`, `email`, `phone`, `password`)
- `POST /api/auth/login` — Log in and receive a JWT

### Events
- `GET /api/events` — List upcoming events (`event_datetime > NOW()`)
- `GET /api/events/search` — Search/filter events (`q`, `name`, `venue`, `city`, `state`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`)
- `GET /api/events/:id` — Fetch a single event by ID (`400` invalid ID, `404` not found)
- `POST /api/events` — Create an event (Admin)
- `PUT /api/events/:id` — Update an event (Admin)
- `DELETE /api/events/:id` — Delete an event (Admin)
- `POST /api/events/:id/add-seats` — Add seats to an event (Admin)

### Bookings
- `POST /api/events/:id/book` — Book 1–10 tickets for an event (Authenticated)
- `GET /api/bookings/me` — View logged-in user's bookings (Authenticated)
- `POST /api/bookings/:id/cancel` — Cancel a booking (Owner, before event starts)

## Local Setup & Run Instructions

### 1. Backend (`backend/`)

1. Navigate to `backend/` and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create `backend/.env` from `backend/.env.example` and configure `DATABASE_URL`, `JWT_SECRET`, `SEED_ADMIN_EMAIL`, and `SEED_ADMIN_PASSWORD`:
   ```bash
   cp .env.example .env
   ```
3. Apply the database schema and migrations (`schema.sql` includes `ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20)`, and `src/db/migrations/001_add_users_phone.sql` records the column migration):
   ```bash
   node src/db/runSchema.js
   ```
4. Optionally seed sample Indian events and the initial admin user (requires `SEED_ADMIN_PASSWORD` in `.env`, and never overwrites an existing admin password):
   ```bash
   node src/db/seedEvents.js
   ```
5. Run tests and start the server:
   ```bash
   npm test
   node src/server.js
   ```

### 2. Frontend (`frontend/`)

1. Navigate to `frontend/` and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Create `frontend/.env` from `frontend/.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Run tests, start dev server, or build for production:
   ```bash
   npm test
   npm run dev
   npm run build
   ```

## Vercel Deployment & SPA Routing

- `frontend/` is deployed with `frontend/` as the Vercel Root Directory (`npm run build` → `dist/`).
- [frontend/vercel.json](./frontend/vercel.json) rewrites `/(.*)` to `/index.html`, resolving 404 errors when refreshing or directly visiting nested routes (`/login`, `/register`, `/my-bookings`, `/account`, `/contact`, `/events/:id`, `/events/:id/book`).
- `backend/` is deployed as a separate Vercel project at `https://ticketsetu-backend.vercel.app`.

## Screenshots

### Homepage (Light Mode)
![Homepage Light Mode](./screenshots/home-light.png)

### Homepage (Dark Mode)
![Homepage Dark Mode](./screenshots/home-dark.png)

### Homepage (Mobile 390×844)
![Homepage Mobile](./screenshots/home-mobile.png)

### Search Modal
![Search Modal](./screenshots/search-modal.png)

### Search Results
![Search Results](./screenshots/search-results.png)

### Explore Events in Your City (Manual City Selection)
![Explore Events in Your City](./screenshots/city-events-fallback.png)

### Individual Event Details Page & Booking Panel
![Event Details Page](./screenshots/event-details.png)

### Checkout Confirmation Panel
![Checkout Confirmation Panel](./screenshots/checkout-booking.png)

### Right-Side Application Drawer
![Right-Side App Drawer](./screenshots/app-drawer.png)

### My Bookings
![My Bookings](./screenshots/my-bookings.png)

### Authentication (Sign In)
![Sign In Page](./screenshots/auth-signin.png)

### Admin Console
![Admin Console](./screenshots/admin-console.png)

## My AI Usage

- **Tools Used:** Google Antigravity for end-to-end TDD authoring, UI/UX redesign, responsive layout verification, and debugging, alongside mentorship/planning guidance for structuring the assessment deliverables.
- **How AI Was Used Across Milestones:**
  - **Milestones 1–5 (Backend & TDD):** Scaffolded Express + PostgreSQL (`pg`), authored failing Jest + Supertest suites (`auth`, `events`, `bookings`) before implementing parameterized SQL queries, JWT middleware, and row-locked transactions.
  - **Milestone 6 & Security Hardening:** Built the React + Vite + Tailwind CSS SPA, enforced `role = 'user'` on public registration, environment-based admin seeding (`SEED_ADMIN_PASSWORD`), future-date event validation, Indian mobile `phone` + `confirmPassword` registration, and `1–10` ticket limits.
  - **Product UI Redesign, App Drawer, Theme System & Vercel Routing:** Added `GET /api/events/:id`, redesigned the homepage (`SearchModal`, `"Top 10 Events Right Now"`, geolocation + manual `"Explore Events in Your City"`, `Footer`), created the dedicated `EventDetailsPage` (`/events/:id`), replaced the top Logout button with a right-side `Navbar` drawer (`Account`, `Contact Us`, `My Bookings`, `Admin Console`, `Logout`), implemented the Light/Dark/System `ThemeContext`, configured `frontend/vercel.json`, captured 12 fresh Playwright screenshots, and expanded both backend Jest and frontend Vitest test suites.
- **Reflection:** Writing failing Vitest and Jest tests first caught subtle regressions (such as unconsumed `mockResolvedValueOnce` queues, missing accessible label associations, and stale `notFound` state on fallback loads) before code reached production.
- **Interview Discussion Points:**
  - Why row-level locking (`SELECT ... FOR UPDATE`) inside `BEGIN`/`COMMIT`/`ROLLBACK` prevents race conditions when booking or cancelling tickets.
  - Why business rules (registration role, phone validation, 1–10 seat limit, future event dates) must be enforced server-side even when validated on the client.
  - How zero-FOUC theme initialization works alongside `prefers-color-scheme` and `localStorage`.
  - Trade-offs between mocked unit/API tests (`pg` pool / `fetch` mocked) and live PostgreSQL + Playwright E2E checks.

## Test Report

### Backend API & Unit Tests (`backend/`)

```bash
cd backend && npm test
```

Latest verified run (`jest --runInBand`, with `pg` pool mocked):
- **Test Suites:** 3 passed, 3 total (`tests/auth.test.js`, `tests/events.test.js`, `tests/bookings.test.js`)
- **Tests:** 58 passed, 58 total

### Frontend Component Tests (`frontend/`)

```bash
cd frontend && npm test
```

Latest verified run (`vitest run`, with React Testing Library + `jsdom` and `fetch` mocked):
- **Test Files:** 7 passed, 7 total (`Navbar.test.jsx`, `HomePage.test.jsx`, `EventDetailsPage.test.jsx`, `AuthPage.test.jsx`, `CheckoutPage.test.jsx`, `Routing.test.jsx`, `Theme.test.jsx`)
- **Tests:** 29 passed, 29 total

### Production Build & Responsive Browser Verification

- **Frontend Production Build (`cd frontend && npm run build`):** Passed (`40 modules transformed`, `491ms`).
- **Playwright Responsive Light & Dark Checks (`360×800`, `390×844`, `768×1024`, `1366×800`):** Verified zero horizontal overflow (`scrollWidth <= innerWidth`), search modal open/Escape, and right-side drawer fit across all 4 viewports in both themes.
