# Event Ticket Booking System

A full-stack Event Ticket Booking System built with **Node.js**, **Express**, **PostgreSQL (Supabase)**, **React**, **Vite**, and **Tailwind CSS**, developed using Test-Driven Development (TDD).

## Live Deployment

- **Frontend Application:** https://ticketsetu-gilt.vercel.app
- **Backend API:** https://ticketsetu-backend.vercel.app
- **GitHub Repository:** https://github.com/meetthakkar204/incubyte-event-ticket-booking

## Vercel Deployment Notes

- `backend/` and `frontend/` are deployed as separate Vercel projects.
- In the `frontend` Vercel project, `VITE_API_URL` is configured as a public Config variable pointing to `https://ticketsetu-backend.vercel.app`.

## Features & Business Rules

- **Authentication & Role-Based Access**:
  - Users can register (`POST /api/auth/register`) with `name`, `email`, Indian mobile `phone` (validated as a 10-digit number starting with `6–9`), and `password` (`bcrypt`-hashed), and log in (`POST /api/auth/login`) with JWT authentication.
  - Registration always assigns `role = 'user'` regardless of any `role` field in the request payload, and the frontend validates **Confirm Password** client-side without sending or storing it.
  - Admin-only routes are protected by `authenticate` and `requireAdmin` middleware (`401` if unauthenticated, `403` if not an admin).
- **Events Management & Search**:
  - Public listing of upcoming events (`GET /api/events`) and multi-filter search (`GET /api/events/search` by `name`, `venue`, `city`, `state`, `category`, date range, and price range).
  - Admins can create (`POST /api/events`), update (`PUT /api/events/:id`), delete (`DELETE /api/events/:id`), and add seats (`POST /api/events/:id/add-seats`). Past `event_datetime` values are rejected (`400`) on create and update.
  - Duplicate `event_code` values are rejected (`409`).
- **Transactional Ticket Booking & Cancellation**:
  - Authenticated users can book between **1 and 10 tickets per booking** (`POST /api/events/:id/book`) inside an explicit PostgreSQL transaction (`BEGIN` / `SELECT ... FOR UPDATE` / `COMMIT` / `ROLLBACK`), enforced on both frontend and backend.
  - Bookings reject invalid or out-of-range ticket counts (`400`), past/started events (`400`), and insufficient seats (`409`).
  - Users can view their own bookings (`GET /api/bookings/me`) and cancel upcoming confirmed bookings (`POST /api/bookings/:id/cancel`), which restores `seats_available` transactionally.

## API Endpoints

### Auth
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Log in and receive a JWT

### Events
- `GET /api/events` — List upcoming events
- `GET /api/events/search` — Search/filter events (`name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`)
- `POST /api/events` — Create an event (Admin)
- `PUT /api/events/:id` — Update an event (Admin)
- `DELETE /api/events/:id` — Delete an event (Admin)
- `POST /api/events/:id/add-seats` — Add seats to an event (Admin)

### Bookings
- `POST /api/events/:id/book` — Book tickets for an event (Authenticated)
- `GET /api/bookings/me` — View logged-in user's bookings (Authenticated)
- `POST /api/bookings/:id/cancel` — Cancel a booking (Owner, before event starts)

## Local Setup & Run Instructions

### 1. Backend (`backend/`)

1. Navigate to `backend/` and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create `backend/.env` from `backend/.env.example` and add your Supabase PostgreSQL `DATABASE_URL` and `JWT_SECRET`:
   ```bash
   cp .env.example .env
   ```
3. Apply the database schema and migrations (`schema.sql` includes `ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20)`, and `src/db/migrations/001_add_users_phone.sql` records the column migration):
   ```bash
   node src/db/runSchema.js
   ```
4. Run the backend test suite:
   ```bash
   npm test
   ```
5. Start the backend server:
   ```bash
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
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

## Screenshots

### Home & Event Discovery
![Home & Event Discovery](./screenshots/home-discovery.png)

### Ticket Checkout
![Ticket Checkout](./screenshots/checkout.png)

### My Bookings
![My Bookings](./screenshots/my-bookings.png)

### Admin Console
![Admin Console](./screenshots/admin-console.png)

## My AI Usage

- **Tools Used**: Google Antigravity for milestone-by-milestone implementation, test authoring, and debugging, alongside mentorship/planning assistance for structuring the TDD workflow.
- **How AI Was Used Across Milestones**:
  - **Milestones 1–2**: Scaffolded the Express + `pg` project structure, `.gitignore`, environment templates, and PostgreSQL schema (`users`, `events`, `bookings`).
  - **Milestones 3–5 (TDD RED → GREEN)**: Wrote failing Jest + Supertest suites first for Auth, Events, and Bookings, then implemented the parameterized SQL controllers, middleware, and explicit database transactions to make all tests pass.
  - **Milestone 6**: Built the React + Vite + Tailwind CSS SPA with JWT-authenticated API requests.
  - **Milestone 7**: Documented the project, setup steps, and test results.
  - **Final Polish, Responsive Fixes & Assessment Compliance**: Fixed mobile navbar wrapping (`360px` / `390px` / `768px` / `1366px`), added `phone` (Indian mobile validation) and `confirmPassword` to registration, added `users.phone` schema migration (`001_add_users_phone.sql`), enforced the `1–10` seat limit in both frontend (`No. of Seats`) and backend, added request timeout handling so auth loading never hangs, and added Vitest + React Testing Library frontend tests alongside expanded backend Jest tests.
- **Reflection**: Using AI in strict RED → GREEN TDD cycles kept each milestone focused, prevented scope creep, and ensured every business rule was backed by an automated test before implementation.
- **Interview Discussion Points**:
  - Why row-level locking (`SELECT ... FOR UPDATE`) inside `BEGIN`/`COMMIT`/`ROLLBACK` prevents race conditions when booking or cancelling tickets.
  - How parameterized SQL (`$1`, `$2`, ...) prevents SQL injection in dynamic search filters.
  - Trade-offs between mocked database unit/integration tests vs. live database integration tests.

## Test Report

### Backend API & Unit Tests (`backend/`)

Run from `backend/`:

```bash
npm test
```

Latest recorded run (`jest --runInBand`, with `pg` pool mocked):
- **Test Suites**: 3 passed, 3 total (`tests/auth.test.js`, `tests/events.test.js`, `tests/bookings.test.js`)
- **Tests**: 54 passed, 54 total

### Frontend Component Tests (`frontend/`)

Run from `frontend/`:

```bash
npm test
```

Latest recorded run (`vitest run`, with React Testing Library + `jsdom` and `fetch` mocked):
- **Test Files**: 3 passed, 3 total (`src/tests/Navbar.test.jsx`, `src/tests/CheckoutPage.test.jsx`, `src/tests/AuthPage.test.jsx`)
- **Tests**: 11 passed, 11 total

### Live Database & Responsive Browser Verification

- Applied `node src/db/runSchema.js` against the configured Supabase PostgreSQL database (`Database schema applied successfully.`).
- Executed live end-to-end API checks against Express + Supabase PostgreSQL covering registration (`phone` validation + ignoring `role: 'admin'`), login, booking quantities `1` and `10`, rejecting `11` (`400`), `GET /api/bookings/me`, and booking cancellation.
- Verified responsive rendering with zero horizontal overflow (`scrollWidth <= innerWidth`) across `360px`, `390px`, `768px`, and `1366px` viewports in headless Edge via Playwright.
