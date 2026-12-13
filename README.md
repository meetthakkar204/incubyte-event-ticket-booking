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
  - Users can register (`POST /api/auth/register`) and log in (`POST /api/auth/login`) with `bcrypt` password hashing and JWT authentication.
  - Admin-only routes are protected by `authenticate` and `requireAdmin` middleware (`401` if unauthenticated, `403` if not an admin).
- **Events Management & Search**:
  - Public listing of upcoming events (`GET /api/events`) and multi-filter search (`GET /api/events/search` by `name`, `venue`, `category`, date range, and price range).
  - Admins can create (`POST /api/events`), update (`PUT /api/events/:id`), delete (`DELETE /api/events/:id`), and add seats (`POST /api/events/:id/add-seats`).
  - Duplicate `event_code` values are rejected (`409`).
- **Transactional Ticket Booking & Cancellation**:
  - Authenticated users can book tickets (`POST /api/events/:id/book`) inside an explicit PostgreSQL transaction (`BEGIN` / `SELECT ... FOR UPDATE` / `COMMIT` / `ROLLBACK`).
  - Bookings reject invalid ticket counts (`400`), past/started events (`400`), and insufficient seats (`409`).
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
3. Apply the database schema:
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
- **Reflection**: Using AI in strict RED → GREEN TDD cycles kept each milestone focused, prevented scope creep, and ensured every business rule was backed by an automated test before implementation.
- **Interview Discussion Points**:
  - Why row-level locking (`SELECT ... FOR UPDATE`) inside `BEGIN`/`COMMIT`/`ROLLBACK` prevents race conditions when booking or cancelling tickets.
  - How parameterized SQL (`$1`, `$2`, ...) prevents SQL injection in dynamic search filters.
  - Trade-offs between mocked database unit/integration tests vs. live database integration tests.

## Test Report

Run the backend test suite from `backend/`:

```bash
npm test
```

Latest recorded run (`jest --runInBand`, with `pg` pool mocked):
- **Test Suites**: 3 passed, 3 total (`tests/auth.test.js`, `tests/events.test.js`, `tests/bookings.test.js`)
- **Tests**: 44 passed, 44 total
