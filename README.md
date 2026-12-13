# TicketSetu — Event Ticket Booking System

A full-stack Event Ticket Booking System built with **Node.js**, **Express**, **PostgreSQL (Supabase)**, **React**, **Vite**, and **Tailwind CSS**, developed using Test-Driven Development (TDD).

## Live Deployment

- **Frontend Application:** https://ticketsetu-gilt.vercel.app
- **Backend API:** https://ticketsetu-backend.vercel.app
- **GitHub Repository:** https://github.com/meetthakkar204/incubyte-event-ticket-booking

## Technology Stack & Architecture

- **Frontend (`frontend/`):** React 19, Vite, React Router DOM (`BrowserRouter`), Tailwind CSS v4, Vitest + React Testing Library.
- **Backend (`backend/`):** Node.js, Express 5, `pg` (node-postgres with parameterized SQL & row-level transactions), `bcrypt`, `jsonwebtoken`, Jest + Supertest.
- **Database:** Supabase PostgreSQL (`users`, `events`, `bookings` tables with foreign keys and `CHECK` constraints).
- **Deployment:** `backend/` and `frontend/` are deployed as separate Vercel projects. `VITE_API_URL` in the frontend Vercel project points to `https://ticketsetu-backend.vercel.app`. `frontend/vercel.json` rewrites all SPA routes (`/(.*)`) to `/index.html` so refreshing nested routes works without 404 errors.

## Features & Business Rules

- **Authentication & Registration:**
  - Public registration (`POST /api/auth/register`) requires `name`, `email`, **Phone Number** (validated as a 10-digit Indian mobile number starting with `6–9` after stripping optional `+91`/`91`/`0` and separators), and `password` (min 6 characters).
  - The registration form validates **Confirm Password** client-side and never sends or stores it on the backend.
  - Public registration always assigns `role = 'user'`, ignoring any `role` field supplied in the request payload.
  - Login (`POST /api/auth/login`) verifies credentials with `bcrypt.compare`, returns a signed JWT, handles request timeouts cleanly via `AbortController`, and disables duplicate submissions while loading.
- **Homepage Event Discovery & Filtering:**
  - Hero section (*"Find Your Next Experience"*) with a unified search bar querying event name, venue, or category (`GET /api/events/search?q=...`) and a clear search action.
  - Collapsible **Advanced Filters** panel (closed by default) supporting **State** (all 28 Indian States + 8 Union Territories), cascading **City**, **Category**, **Min/Max Price (`₹`)**, **Event Date**, and **Sort By** (`Soonest Date`, `Price: Low to High`, `Price: High to Low`, `Most Seats Available`), plus **Reset** and active filter chips.
  - **Explore by Category** section derived dynamically from upcoming events, allowing one-click category filtering and clearing.
  - **Upcoming Events** grid with **View All Events**, loading/empty/error states, seat availability bars, `₹` pricing, and **Select Tickets** / **Sold Out** / **Event Started** actions.
- **Right-Side Application Drawer & Navigation:**
  - Clean single-row top navbar with the **TicketSetu** logo and an accessible **"Open navigation menu"** button (no top Logout button).
  - Slide-in right-side drawer with backdrop, close button, Escape-key closing, body scroll lock, and role-based menu items:
    - **Buyers:** Home / Events (`/`), Account (`/account`), My Bookings (`/my-bookings`), Contact Us (`/contact`), and Logout.
    - **Admins:** Home / Events (`/`), Account (`/account`), Admin Console (`/admin`), Contact Us (`/contact`), and Logout.
    - **Guests:** Home / Events (`/`), Sign In (`/login`), Register (`/register`), and Contact Us (`/contact`).
  - Dedicated **404 Page Not Found** view (`*`) for unknown routes.
- **Transactional Ticket Booking & Cancellation:**
  - Checkout (`/events/:id/book`) features a **`No. of Seats`** stepper enforcing **1 to 10 seats per booking** (capped by `seats_available`) with immediate `₹` total-price calculation and confirmation modal.
  - The backend (`POST /api/events/:id/book`) enforces `1 <= tickets <= 10` as a whole integer before starting an explicit PostgreSQL transaction (`BEGIN` / `SELECT ... FOR UPDATE` / `COMMIT` / `ROLLBACK`), rejecting past events (`400`) and insufficient seats (`409`).
  - Authenticated buyers can view their bookings (`GET /api/bookings/me`) and cancel upcoming confirmed bookings (`POST /api/bookings/:id/cancel`), restoring `seats_available` transactionally.
- **Admin Event Management (`/admin`):**
  - Protected by `authenticate` and `requireAdmin` middleware (`401`/`403`).
  - Admins can create, edit, delete events (rejecting past `event_datetime` with `400` and duplicate `event_code` with `409`), and add seats (`POST /api/events/:id/add-seats`).

## API Endpoints

### Auth
- `POST /api/auth/register` — Register a new buyer (`name`, `email`, `phone`, `password`)
- `POST /api/auth/login` — Log in and receive a JWT

### Events
- `GET /api/events` — List upcoming events (`event_datetime > NOW()`)
- `GET /api/events/search` — Search/filter events (`q`, `name`, `venue`, `city`, `state`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`)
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
5. Run the backend test suite:
   ```bash
   npm test
   ```
6. Start the backend server:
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
3. Run the frontend test suite:
   ```bash
   npm test
   ```
4. Start the Vite development server or build for production:
   ```bash
   npm run dev
   npm run build
   ```

## Vercel SPA Routing Configuration

The frontend Vercel project uses `frontend/` as its Root Directory (`vite build` → `dist/`). [frontend/vercel.json](./frontend/vercel.json) configures a catch-all rewrite to `/index.html` so refreshing or directly visiting nested routes (`/login`, `/register`, `/my-bookings`, `/account`, `/contact`, `/events/:id/book`) resolves cleanly to the React Router SPA instead of returning a Vercel 404.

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

- **Tools Used:** Google Antigravity for milestone-by-milestone implementation, TDD test authoring, responsive layout fixes, and debugging, alongside mentorship/planning guidance for structuring the assessment workflow.
- **How AI Was Used Across Milestones:**
  - **Milestones 1–2:** Scaffolded the Express + `pg` project structure, `.gitignore`, environment templates, and PostgreSQL schema (`users`, `events`, `bookings`).
  - **Milestones 3–5 (TDD RED → GREEN):** Wrote failing Jest + Supertest suites first for Auth, Events, and Bookings, then implemented parameterized SQL controllers, middleware, and explicit PostgreSQL transactions.
  - **Milestone 6:** Built the React + Vite + Tailwind CSS SPA (**TicketSetu**) with Indian locations (`28 States + 8 UTs`), `₹` pricing, checkout-triggered auth, and admin console.
  - **Security & Business-Rule Hardening:** Enforced `role = 'user'` on public registration, environment-based initial admin seeding (`SEED_ADMIN_PASSWORD`), and future-date validation on event creation/updates.
  - **Final Polish, App Drawer & Vercel Routing:** Added `phone` and `confirmPassword` registration validation with `001_add_users_phone.sql` migration, enforced the `1–10` seat booking limit on both frontend and backend, fixed auth loading timeout handling, redesigned the homepage search/discovery + collapsible Advanced Filters + Explore by Category, replaced the top Logout button with a right-side application drawer, added `Account`, `Contact Us`, and `404` pages, and configured `frontend/vercel.json` for SPA nested-route refreshes.
- **Reflection:** Driving changes with explicit RED → GREEN TDD tests across both backend (`Jest + Supertest`) and frontend (`Vitest + React Testing Library`) caught edge cases early (such as missing form label associations, duplicate button roles, and query-param seat clamping) and kept every business rule verified before deployment.
- **Interview Discussion Points:**
  - Why row-level locking (`SELECT ... FOR UPDATE`) inside `BEGIN`/`COMMIT`/`ROLLBACK` prevents race conditions when booking or cancelling tickets.
  - How parameterized SQL (`$1`, `$2`, ...) prevents SQL injection in dynamic search filters.
  - Why business rules (like `1–10` ticket limits, registration role assignment, and future event dates) must be enforced server-side in addition to frontend UX validation.
  - Trade-offs between mocked unit/API tests (`pg` pool / `fetch` mocked) and live database integration & Playwright browser tests.

## Test Report

### Backend API & Unit Tests (`backend/`)

```bash
cd backend && npm test
```

Latest verified run (`jest --runInBand`, with `pg` pool mocked):
- **Test Suites:** 3 passed, 3 total (`tests/auth.test.js`, `tests/events.test.js`, `tests/bookings.test.js`)
- **Tests:** 55 passed, 55 total

### Frontend Component Tests (`frontend/`)

```bash
cd frontend && npm test
```

Latest verified run (`vitest run`, with React Testing Library + `jsdom` and `fetch` mocked):
- **Test Files:** 5 passed, 5 total (`src/tests/Navbar.test.jsx`, `src/tests/HomePage.test.jsx`, `src/tests/AuthPage.test.jsx`, `src/tests/CheckoutPage.test.jsx`, `src/tests/Routing.test.jsx`)
- **Tests:** 23 passed, 23 total

### Production Build & Live Responsive Verification

- **Frontend Build (`cd frontend && npm run build`):** Passed (`35 modules transformed`).
- **Database Schema Migration (`node src/db/runSchema.js`):** Applied cleanly to Supabase PostgreSQL (`Database schema applied successfully.`).
- **Playwright Responsive Browser Checks (`360×800`, `390×844`, `768×1024`, `1366×800`):** Verified zero horizontal overflow (`scrollWidth <= innerWidth`), right-side drawer open/close/Escape/backdrop/logout behavior, collapsible Advanced Filters, and updated screenshots.
