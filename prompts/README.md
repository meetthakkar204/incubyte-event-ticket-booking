# TicketSetu — Event Ticket Booking System

TicketSetu is a full-stack role-based event ticket booking web application built for Indian events, supporting event discovery across 28 Indian states and 8 union territories, Indian Rupee (`₹`) pricing, JWT authentication, transactional seat booking and cancellation, and an admin event management console.

## Live Deployment

* **Frontend Application:** [https://ticketsetu-gilt.vercel.app](https://ticketsetu-gilt.vercel.app)
* **Backend API:** [https://ticketsetu-backend.vercel.app](https://ticketsetu-backend.vercel.app)
* **GitHub Repository:** [https://github.com/meetthakkar204/incubyte-event-ticket-booking](https://github.com/meetthakkar204/incubyte-event-ticket-booking)

## Tech Stack

* **Backend:** Node.js, Express, `pg` (`Pool` with explicit `BEGIN` / `COMMIT` / `ROLLBACK` transactions and `FOR UPDATE` row locking), `bcrypt`, `jsonwebtoken`, `cors`, `dotenv`
* **Database:** Supabase PostgreSQL
* **Frontend:** React, Vite, React Router (`react-router-dom`), Tailwind CSS
* **Testing:** Jest and Supertest
* **Hosting:** Vercel (`ticketsetu-backend` for Express API, `ticketsetu` for Vite SPA)

## Core Features & Business Rules

* **Public Event Discovery (`/`)**: Guests can browse upcoming events (`GET /api/events`) and filter/search (`GET /api/events/search`) by keyword, state, city, venue, category, date range, and price range in `₹`, as well as sort results. Booking is disabled when sold out (`seats_available <= 0`) or when an event has already started.
* **Checkout & Checkout-Triggered Auth (`/events/:id/book`, `/login`, `/register`)**: Users select ticket quantity (`>= 1`) with a live `₹` itemized total. Unauthenticated visitors are redirected to `/login` with their target checkout route and ticket count preserved, returning to complete booking after sign-in.
* **Transactional Booking & Cancellation (`POST /api/events/:id/book`, `GET /api/bookings/me`, `POST /api/bookings/:id/cancel`)**:
  * Ticket counts must be whole integers `>= 1`.
  * Booking locks the event row inside a transaction, rejects past/started events or insufficient seats, computes `ticket_price * tickets`, decrements `seats_available`, and records a `confirmed` booking.
  * Cancelling a booking checks ownership, blocks cancellations for already-cancelled bookings or events that have already started, marks the booking `cancelled` with `cancelled_at`, and restores `seats_available` transactionally.
* **Admin Console (`/admin`)**: Restricted to `role === 'admin'` (`requireAdmin`), supporting event creation, event editing, event deletion, and adding seats (`POST /api/events/:id/add-seats`).

## API Endpoints Overview

* `GET /api/health` — Health check returning `{ "status": "ok" }`
* `POST /api/auth/register` — Register a new user account (`201`, excluding `password_hash`)
* `POST /api/auth/login` — Authenticate credentials and issue a JWT token (`200`)
* `GET /api/events` — List upcoming events (`200`)
* `GET /api/events/search` — Search and filter events by `name`, `venue`, `city`, `state`, `category`, date range, and price range (`200`)
* `POST /api/events` — Create an event (Admin only, `201`)
* `PUT /api/events/:id` — Update an event (Admin only, `200`)
* `DELETE /api/events/:id` — Delete an event (Admin only, `200`)
* `POST /api/events/:id/add-seats` — Add positive integer seats to an event (Admin only, `200`)
* `POST /api/events/:id/book` — Book tickets for an event (Authenticated, `201`)
* `GET /api/bookings/me` — View bookings belonging to the authenticated user (`200`)
* `POST /api/bookings/:id/cancel` — Cancel a confirmed upcoming booking owned by the user (`200`)

## Local Setup & Run Instructions

### 1. Backend Setup

```bash
cd backend
npm install
copy .env.example .env
```

Update `backend/.env` with your Supabase `DATABASE_URL`, `JWT_SECRET`, and `PORT` (for example `PORT=5000`), then apply the schema, seed sample Indian events and the demo admin account (`admin@ticketsetu.in` / `Admin@123`), run the test suite, and start the server:

```bash
node src/db/runSchema.js
node src/db/seedEvents.js
npm test
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
copy .env.example .env
```

Set `VITE_API_URL` in `frontend/.env` to your running backend URL (for example `http://localhost:5000` locally or `https://ticketsetu-backend.vercel.app` against the deployed API), then run:

```bash
npm run build
npm run dev
```

## Vercel Deployment Notes

* **Separate Projects:** Deploy `backend` (`Root Directory: backend`, Express preset) and `frontend` (`Root Directory: frontend`, Vite preset) as separate Vercel projects.
* **Backend Environment Variables:** Configure `DATABASE_URL` and `JWT_SECRET` in the `backend` Vercel project settings before deploying.
* **Frontend Environment Variable (`VITE_API_URL`):** Configure `VITE_API_URL` as a **Config** variable set to `https://ticketsetu-backend.vercel.app` (without a trailing slash or link formatting) and redeploy with build cache unchecked whenever `VITE_API_URL` changes.

## Screenshots

Place screenshots under `screenshots/` and link them here:

* Event Discovery & Filters (`/`)
* Ticket Checkout (`/events/:id/book`)
* My Bookings (`/my-bookings`)
* Admin Console (`/admin`)

## Test Report

Run the backend test suite inside `backend/`:

```bash
npm test
```

Latest verified test run results:

* **Test Suites:** 3 passed (`tests/auth.test.js`, `tests/events.test.js`, `tests/bookings.test.js`), 3 total
* **Tests:** 44 passed, 44 total

## My AI Usage

* **Tools Used:** Google Antigravity and AI mentorship/planning assistance across development, debugging, deployment, and documentation milestones.
* **How AI Was Used:** Used iteratively across milestones to scaffold the project, write RED-phase TDD tests before GREEN-phase implementations, resolve role-based routing and admin state issues, seed Indian event data, and diagnose Vercel environment and deployment issues.
* **Workflow Reflection:** Breaking work into focused milestones and verifying each step with `npm test` and `npm run build` kept changes clean, prevented regressions in the 44-test suite, and made debugging faster when routing or environment configuration issues occurred.
* **Interview Discussion Points:**
  * How `SELECT ... FOR UPDATE` inside `BEGIN` / `COMMIT` / `ROLLBACK` prevents race conditions and overbooking under concurrent requests.
  * How RED-to-GREEN TDD milestones isolate input validation, authentication/admin middleware, and conflict responses (`400`, `401`, `403`, `404`, `409`).
  * How `VITE_API_URL` is baked at build time in Vite and how Vercel project/environment configuration impacts production API calls.

## Session Logs

Unedited session logs and prompt records are stored in `prompts/`.