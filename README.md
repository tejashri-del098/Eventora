<div align="center">

<img src="frontend/public/favicon.svg" width="72" height="72" alt="Eventora logo" />

# Eventora

**Go out. Feel more.**<br/>
A full-stack event ticket booking platform: discover events, book in two taps, carry every ticket as a QR pass, and run the door with a built-in check-in scanner.

![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A520-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-file%20DB-003B57?logo=sqlite&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
<br/>
![Tests](https://img.shields.io/badge/tests-201%20passing-16A34A)
![Backend coverage](https://img.shields.io/badge/backend%20coverage-97.8%25-16A34A)
![TDD](https://img.shields.io/badge/built%20with-TDD-4F46E5)

[Quick start](#-quick-start) · [Features](#-features) · [Screenshots](#-screenshots) · [Architecture](#-architecture) · [API](#-api-reference) · [Testing](#-testing--tdd) · [My AI Usage](#-my-ai-usage)

<img src="docs/screenshots/02-explore.jpg" alt="Eventora Explore page" width="900" />

</div>

---

## 📖 About

Eventora is my submission for the **Incubyte TDD Kata: Event Ticket Booking System**. It is a RESTful API and a React single-page app that let people **register, browse and search events, book tickets, and cancel bookings**, and let **admins manage events and seat capacity**, all enforcing the kata's business rules.

On top of the required scope, Eventora behaves like a real ticketing product. Every booking gets a **QR ticket and a downloadable PDF**. Sold-out events have a **smart waitlist**. **Notifications** cover bookings, reminders and event changes. There are **recommendations**, a **calendar**, **verified reviews**, and an **admin console** with analytics, bulk actions, CSV export and a **camera-based QR check-in scanner**.

The UI follows my own [Figma design](https://www.figma.com/proto/paVUsxku6UQsFqCA0uAMEd/Untitled?node-id=2-916), with a full night mode and generated event posters.

### At a glance

| | |
|---|---|
| **Backend** | Node.js · TypeScript · Express 5 · Prisma 6 · SQLite · JWT · Zod |
| **Frontend** | React 19 · TypeScript · Tailwind CSS 4 · Vite · TanStack Query · React Router |
| **Tests** | **201 passing**: 161 backend (Vitest + Supertest on a real SQLite DB) and 40 frontend (React Testing Library) |
| **Backend coverage** | 97.8% statements · 90.5% branches · 94.5% functions |
| **Setup** | Two commands, no database server needed |

---

## ✅ Kata requirements checklist

| Requirement | Status | Where |
|---|:---:|---|
| RESTful API in Node.js/TypeScript (Express) | ✅ | `backend/` |
| Persistent database (not in-memory) | ✅ | SQLite file via Prisma (`backend/prisma/dev.db`) |
| Register and log in, token-based auth (JWT) | ✅ | `POST /api/auth/register`, `POST /api/auth/login` |
| `POST /api/events` (admin) | ✅ | Unique event code enforced |
| `GET /api/events` (upcoming events) | ✅ | Published and not yet started, soonest first |
| `GET /api/events/search` by name, venue, category, date range, price range | ✅ | Filters can be combined, plus sorting |
| `PUT /api/events/:id` and `DELETE /api/events/:id` (admin) | ✅ | |
| `POST /api/events/:id/book` with `{ "tickets": 2 }` | ✅ | Atomic, can't oversell |
| `POST /api/events/:id/add-seats` with `{ "seats": 50 }` (admin) | ✅ | |
| `GET /api/bookings/me` | ✅ | |
| `POST /api/bookings/:id/cancel` (owner only) | ✅ | |
| Each event has an ID, code, name, venue, category, date/time, price, seats | ✅ | `backend/prisma/schema.prisma` |
| Rules: unique code · valid ticket count · no past events · full booking record · cancellation rules | ✅ | [Business rules](#-business-rules) |
| React + Tailwind SPA: auth forms, event list, search and filters | ✅ | `frontend/` |
| Book button with quantity, disabled when sold out or started | ✅ | `BookButton`, `Checkout` |
| My Bookings page with Cancel where allowed | ✅ | `/bookings` |
| Admin UI to add, update and delete events and add seats | ✅ | `/admin` |
| Responsive, visually appealing design | ✅ | Desktop and mobile, day and night themes |
| TDD with red-green history | ✅ | [docs/commit-guide.md](docs/commit-guide.md) |
| README, screenshots, My AI Usage, test report | ✅ | This file · [docs/test-report.md](docs/test-report.md) |
| AI chat history in `prompts/` | ✅ | [prompts/](prompts/): unedited session exports |

---

## 🚀 Quick start

**Requirements:** Node.js **20 or newer** and npm. That's all: SQLite is a file, so there's no database server to install.

```bash
# 1. Install everything, create the database and load demo data
npm run setup

# 2. Start the API and the web app together
npm run dev
```

| | URL |
|---|---|
| 🌐 Web app | **http://localhost:5173** |
| 🔌 API | http://localhost:4000/api (the web app proxies `/api` to it) |

`npm run setup` installs the dependencies, creates `backend/.env` from `.env.example`, creates the SQLite database and seeds the demo data. Run `npm run db:seed -w backend` at any time to reset the demo data.

### 🔑 Demo accounts

| Role | Email | Password | What to try |
|---|---|---|---|
| 👑 Admin | `admin@eventora.dev` | `Admin@12345` | Analytics, bulk publish, add seats, CSV export, QR check-in |
| 🎟️ Attendee | `alex@eventora.dev` | `Alex@12345` | Upcoming and past tickets, saved events, write a review |
| ⏳ Attendee | `maya@eventora.dev` | `Maya@12345` | On the waitlist for the sold-out *Brooklyn Night Market* |

The seed data contains 17 New York events: past events (for reviews), a sold-out event (waitlist), an almost-full event ("Only 6 left"), a draft, and about 300 bookings spread over the last 30 days so the analytics have real shape.

<details>
<summary><b>Useful scripts</b></summary>

| Command | What it does |
|---|---|
| `npm run setup` | Install, create `.env`, create the DB, seed |
| `npm run dev` | API (`:4000`) and web app (`:5173`) with hot reload |
| `npm test` | Backend and frontend test suites |
| `npm run test:coverage` | Both suites with coverage (HTML in `*/coverage/`) |
| `npm run build` | Type-check the backend and build the frontend for production |
| `npm run db:seed -w backend` | Reset the demo data |

</details>

<details>
<summary><b>Environment variables</b> (<code>backend/.env</code>)</summary>

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `file:./dev.db` | SQLite file, relative to `backend/prisma/` |
| `JWT_SECRET` | `change-me-…` | Signs the auth tokens. **Change it anywhere other than your machine.** |
| `API_PORT` | `4000` | API port (named `API_PORT` so tools that set `PORT` for the frontend don't clash) |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed browser origin |

</details>

<details>
<summary><b>Troubleshooting</b></summary>

- **npm 11 says install scripts are blocked:** the root `package.json` already approves the only four that are needed (`prisma`, `@prisma/client`, `@prisma/engines`, `esbuild`) under `allowScripts`. Run `npm run setup` again.
- **`@prisma/client did not initialize yet`:** run `npx prisma generate` inside `backend/`.
- **Port 4000 or 5173 is already in use:** change `API_PORT` in `backend/.env`, or stop the other process.
- **Logged out unexpectedly after re-seeding:** the seed recreates users, so old tokens become invalid. Just log in again.

</details>

---

## ✨ Features

### 🎟️ For attendees

| Feature | Details |
|---|---|
| **Discover** | Search by keyword and location, category chips, quick date filters (*Tonight*, *This weekend*, *Next 30 days*, custom range), price filters, and sorting. Filters live in the URL, so searches can be shared. |
| **Recommended for you** | Ranks events by the categories you save (×2) and book (×3), skips events you've booked or that are sold out, and explains itself: *"Because you like concert & arts events"*. New users see what's popular. |
| **Trending** | Upcoming events with the most tickets sold. |
| **Live seat availability** | A seat meter on every event. *"Only N left"* appears **only** when it's true (≤ 10 seats or ≤ 10% of capacity). Sold-out and started states are clear. |
| **Two-step checkout** | Quantity stepper, order summary with **no hidden fees**, a confirm button that can't double-submit, and a booking celebration. |
| **Digital tickets** | Every booking gets a human-friendly code (`EVT-261217-SZJN`), a scannable **QR code**, a **PDF download** and **Add to calendar (.ics)**. |
| **My Event Wallet** | Upcoming and past passes, with a live *"Starts in 2d 4h"* countdown. |
| **My bookings** | All / Confirmed / Completed / Cancelled tabs and a safe cancel dialog. |
| **Saved events** | A heart on every card and a dedicated Saved page. |
| **Smart waitlist** | Join a sold-out event and see your position. When seats open up (a cancellation or the admin adds seats), everyone waiting is alerted once. Nobody is booked or charged automatically. |
| **Notification center** | Booking confirmed or cancelled, reminders 48 hours before your event, waitlist alerts, and *"time or venue changed"* alerts for ticket holders, with an unread badge. |
| **Event calendar** | A month view with dots for events and your tickets, plus a list view. |
| **Verified reviews** | Only attendees with a confirmed booking can rate an event, only after it starts, and only once. Shows the average and star distribution. |

### 🛠️ For admins

| Feature | Details |
|---|---|
| **Analytics overview** | Revenue, tickets sold, seats remaining, upcoming events, a tickets-per-day chart, best sellers with sell-through, and a category split. |
| **Event management** | Search, filter and sort; select several events to **publish or unpublish** them together; add, edit and delete with a live poster preview. |
| **Seat management** | Capacity, booked and available counts, and **add seats** with a preview (*"New capacity: 140 seats"*). |
| **Attendees** | Per-event attendee list with check-in status and search. |
| **CSV export** | All bookings or one event's, protected against spreadsheet formula injection. |
| **QR check-in** | Scan with the device camera or type a booking ID. The result is one of *valid*, *already checked in (with time)*, *cancelled*, *invalid* or *wrong event*. A ticket can never be admitted twice. |

### 🎨 Creative touches

- **Generated posters.** Events without an image get a unique night-scene poster drawn from the event code, with a motif per category: stage glow for music, string lights for markets, a spotlight for comedy, a running track for sports, curtains for theatre.
- **Night mode.** A full dark theme that follows your system until you choose.
- **⌘K / Ctrl+K command palette.** Jump to any event or page.
- **Venue time zone.** Event times show in New York time, the venue's local time, wherever you're viewing from.
- **Accessibility.** Semantic landmarks, a skip link, labelled controls, visible focus rings, keyboard-friendly dialogs, and reduced-motion support.

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/01-landing.jpg" alt="Landing page" /><br/><sub><b>Landing</b>: hero with poster montage</sub></td>
    <td width="50%"><img src="docs/screenshots/03-event-detail.jpg" alt="Event detail" /><br/><sub><b>Event detail</b>: live seats, honest urgency, save, add to calendar</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/04-checkout.jpg" alt="Checkout" /><br/><sub><b>Checkout</b>: quantity, summary, no booking fees</sub></td>
    <td><img src="docs/screenshots/05-booking-complete.jpg" alt="Booking complete" /><br/><sub><b>Booking complete</b>: QR pass and confetti</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/08-digital-ticket.jpg" alt="Digital ticket" /><br/><sub><b>Digital ticket</b>: QR code, PDF download</sub></td>
    <td><img src="docs/screenshots/07-wallet.jpg" alt="Event wallet" /><br/><sub><b>My Event Wallet</b>: upcoming and past passes</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/06-my-bookings.jpg" alt="My bookings" /><br/><sub><b>My bookings</b>: status tabs and safe cancel</sub></td>
    <td><img src="docs/screenshots/09-calendar.jpg" alt="Calendar" /><br/><sub><b>Event calendar</b>: your tickets and upcoming events</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/10-notifications.jpg" alt="Notifications" /><br/><sub><b>Notification center</b></sub></td>
    <td><img src="docs/screenshots/19-night-mode.jpg" alt="Night mode" /><br/><sub><b>Night mode</b></sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/11-admin-overview.jpg" alt="Admin overview" /><br/><sub><b>Admin analytics</b></sub></td>
    <td><img src="docs/screenshots/12-admin-manage-events.jpg" alt="Manage events" /><br/><sub><b>Manage events</b>: bulk actions, CSV export</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/13-admin-add-event.jpg" alt="Add event" /><br/><sub><b>Add event</b>: live poster preview</sub></td>
    <td><img src="docs/screenshots/14-admin-seats.jpg" alt="Seat management" /><br/><sub><b>Seat management</b>: add seats with a preview</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/15-admin-check-in.jpg" alt="QR check-in" /><br/><sub><b>QR check-in</b>: camera or manual entry</sub></td>
    <td><img src="docs/screenshots/16-admin-attendees.jpg" alt="Attendees" /><br/><sub><b>Attendees</b>: check-in status</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/17-mobile-explore.jpg" alt="Mobile explore" width="260" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/18-mobile-ticket.jpg" alt="Mobile ticket" width="260" />
  <br/><sub><b>Mobile</b>: Explore and the digital ticket</sub>
</p>

---

## 🏗️ Architecture

```mermaid
flowchart LR
  subgraph Browser["Browser · React SPA (Vite, :5173)"]
    UI["Pages & components<br/>Tailwind CSS"] --> Q["TanStack Query hooks"]
    Q --> C["api() client<br/>+ JWT bearer"]
  end
  C -- "/api (dev proxy)" --> R
  subgraph Server["Node.js · Express 5 (:4000)"]
    R["Routers<br/>requireAuth · requireAdmin · Zod"] --> U["Use cases<br/>one file per business action"]
    U --> E["Typed errors → error handler<br/>{ error: { code, message } }"]
  end
  U -- "Prisma" --> DB[("SQLite<br/>dev.db")]
```

**Backend design: one use case per file.**

```
backend/src/
├── app.ts                createApp(ctx): mounts routers, one error handler
├── context.ts            AppContext = { db, clock }, passed to every use case
├── lib/                  clock, typed errors, money (cents), ticket codes
├── middleware/           requireAuth, requireAdmin, Zod validation, errors
└── modules/
    ├── auth/             registerUser · loginUser · tokens
    ├── events/           createEvent · listUpcomingEvents · searchEvents · getEvent
    │                     updateEvent · deleteEvent · addSeats
    ├── bookings/         bookTickets · listMyBookings · getBooking · cancelBooking
    ├── notifications/    notify · listNotifications (lazy reminders) · markRead
    ├── saved/  waitlist/  reviews/  recommendations/
    └── admin/            getStats · manageEvents · attendees · exportBookingsCsv · checkIn
```

- **Single responsibility:** each business action lives in its own file, which also keeps the test-first history readable.
- **Dependency injection:** use cases receive `ctx` (Prisma client and clock) instead of importing singletons. Tests inject a test database and a `FixedClock`, so time-based rules (past events, cancellation windows, reminders) are deterministic.
- **One error shape:** `ValidationError 400 · UnauthorizedError 401 · ForbiddenError 403 · NotFoundError 404 · ConflictError 409 · BusinessRuleError 422`. All become `{ "error": { "code", "message", "details?" } }`.
- **Money is stored in integer cents**, so there are no floating-point rounding errors. The price paid is copied onto each booking.

### How booking stays correct under load

```mermaid
sequenceDiagram
  autonumber
  participant A as Alex
  participant M as Maya
  participant API as bookTickets()
  participant DB as SQLite
  Note over DB: Event has 3 seats left
  A->>API: book 2 tickets
  M->>API: book 2 tickets
  API->>DB: UPDATE seats = seats - 2 WHERE id = ? AND seats >= 2
  DB-->>API: 1 row updated (Alex)
  API->>DB: INSERT booking (unit price, total, CONFIRMED)
  API-->>A: 201 Booking EVT-…
  API->>DB: UPDATE … WHERE seats >= 2
  DB-->>API: 0 rows (only 1 seat left)
  API-->>M: 422 "Only 1 seat left — choose 1 or fewer."
```

Seats are claimed with **one conditional update inside a transaction**, not "read, then write", so two people can never buy the same last seat. A test proves it.

### Data model

```mermaid
erDiagram
  USER ||--o{ BOOKING : makes
  USER ||--o{ SAVED_EVENT : saves
  USER ||--o{ WAITLIST_ENTRY : joins
  USER ||--o{ REVIEW : writes
  USER ||--o{ NOTIFICATION : receives
  EVENT ||--o{ BOOKING : has
  EVENT ||--o{ SAVED_EVENT : "saved as"
  EVENT ||--o{ WAITLIST_ENTRY : has
  EVENT ||--o{ REVIEW : has
  USER {
    string id PK
    string email UK
    string passwordHash
    string role "USER | ADMIN"
  }
  EVENT {
    string id PK
    string code UK
    string name
    string venue
    string city
    string category
    datetime startsAt
    int priceCents
    int totalSeats
    int seatsAvailable
    string status "PUBLISHED | DRAFT"
  }
  BOOKING {
    string id PK
    string ticketCode UK
    int tickets
    int unitPriceCents
    int totalPriceCents
    string status "CONFIRMED | CANCELLED"
    datetime createdAt
    datetime checkedInAt
  }
```

---

## 📏 Business rules

| Rule | How it's enforced | Error |
|---|---|---|
| **Unique event code** | Stored uppercase with a unique index; checked on create **and** on update | `409 DUPLICATE_EVENT_CODE` |
| **Ticket count** must be a whole number ≥ 1 | Strict validation: `"2"`, `2.5`, `0`, `-1` and missing are all rejected, and **seats stay unchanged** | `400 VALIDATION_ERROR` |
| **Ticket count ≤ seats available** | Conditional atomic update | `422 NOT_ENOUGH_SEATS` "Only 3 seats left — choose 3 or fewer." |
| **No past events** | `startsAt <= now` can't be booked | `422 EVENT_STARTED` |
| **Booking record** | Stores user, event, tickets, **unit price at booking time**, total, booking time and status | — |
| **Cancellation: owner only** | Checked against the booking's `userId` | `403 NOT_BOOKING_OWNER` |
| **Cancellation: before the event starts** | | `422 EVENT_STARTED` |
| **Cancellation: only once** | Conditional update `WHERE status = CONFIRMED`, so seats are returned exactly once even for simultaneous requests | `409 BOOKING_ALREADY_CANCELLED` |

**Extra rules I added:**
- Capacity can't be lowered below tickets already sold (`422 CAPACITY_BELOW_SOLD`).
- An event can't be deleted while customers hold tickets for it; unpublish it instead (`409 EVENT_HAS_BOOKINGS`).
- Drafts can't be booked.
- Reviews need a confirmed booking for an event that has started.

---

## 🔌 API reference

All endpoints are under `/api` and return JSON. 🔒 needs `Authorization: Bearer <token>`. 👑 is admin only.

<details open>
<summary><b>Auth</b></summary>

| Method | Endpoint | Body / notes |
|---|---|---|
| `POST` | `/auth/register` | `{ name, email, password }` → `201 { token, user }` |
| `POST` | `/auth/login` | `{ email, password }` → `{ token, user }` |
| `GET` | `/auth/me` 🔒 | Current user |

</details>

<details open>
<summary><b>Events</b></summary>

| Method | Endpoint | Body / notes |
|---|---|---|
| `GET` | `/events` 🔒 | Upcoming published events, soonest first |
| `GET` | `/events/search` 🔒 | `?q=&venue=&category=&from=&to=&minPrice=&maxPrice=&sort=date\|price_asc\|price_desc\|popularity` |
| `GET` | `/events/:id` 🔒 | Details + `isSaved`, `onWaitlist`, `canReview`, `myReview` |
| `POST` | `/events` 🔒👑 | `{ code, name, description, venue, city, category, startsAt, price, seats, imageUrl?, status? }` |
| `PUT` | `/events/:id` 🔒👑 | Any subset of fields; `totalSeats` can't drop below tickets sold |
| `DELETE` | `/events/:id` 🔒👑 | `204`, or `409` if customers hold tickets |
| `POST` | `/events/:id/add-seats` 🔒👑 | `{ "seats": 50 }` |
| `GET` | `/events/recommended` 🔒 | `{ reason, events }` |
| `GET` | `/events/trending` 🔒 | Most tickets sold |

</details>

<details open>
<summary><b>Bookings</b></summary>

| Method | Endpoint | Body / notes |
|---|---|---|
| `POST` | `/events/:id/book` 🔒 | `{ "tickets": 2 }` → `201` booking with `ticketCode` |
| `GET` | `/bookings/me` 🔒 | My bookings, newest first, with `canCancel` |
| `GET` | `/bookings/:id` 🔒 | One booking (owner or admin) |
| `POST` | `/bookings/:id/cancel` 🔒 | Owner only, before the event starts, once |

</details>

<details>
<summary><b>Saved, waitlist, reviews, notifications</b></summary>

| Method | Endpoint | Body / notes |
|---|---|---|
| `POST` / `DELETE` | `/events/:id/save` 🔒 | Save / unsave |
| `GET` | `/saved` 🔒 | My saved events |
| `POST` / `DELETE` | `/events/:id/waitlist` 🔒 | Join (sold-out only) → `{ position }` / leave |
| `GET` | `/waitlist/me` 🔒 | Events I'm waiting for |
| `GET` | `/events/:id/reviews` 🔒 | `{ average, count, distribution, items }` |
| `POST` | `/events/:id/reviews` 🔒 | `{ rating: 1-5, comment? }` |
| `GET` | `/notifications` 🔒 | `{ unreadCount, items }` |
| `POST` | `/notifications/:id/read` · `/notifications/read-all` 🔒 | Mark as read |

</details>

<details>
<summary><b>Admin</b></summary>

| Method | Endpoint | Body / notes |
|---|---|---|
| `GET` | `/admin/stats` 🔒👑 | Totals, 30-day series, top events, categories |
| `GET` | `/admin/events` 🔒👑 | All events incl. drafts and past · `?q=&status=&sort=` |
| `PATCH` | `/admin/events/status` 🔒👑 | `{ ids: [...], status: "PUBLISHED" \| "DRAFT" }` |
| `GET` | `/admin/events/:id/attendees` 🔒👑 | Attendee list |
| `GET` | `/admin/bookings/export.csv` 🔒👑 | CSV download · optional `?eventId=` |
| `POST` | `/admin/check-in` 🔒👑 | `{ code, eventId? }` → `{ result, booking, checkedInAt }` |
| `GET` | `/admin/check-in/:code` 🔒👑 | Preview a ticket without checking it in |

</details>

**Example**

```bash
TOKEN=$(curl -s localhost:4000/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"alex@eventora.dev","password":"Alex@12345"}' | jq -r .token)

curl -s "localhost:4000/api/events/search?venue=brooklyn&maxPrice=25" -H "Authorization: Bearer $TOKEN"
```

Errors always have the same shape:

```json
{ "error": { "code": "NOT_ENOUGH_SEATS", "message": "Only 3 seats left — choose 3 or fewer." } }
```

---

## 🧪 Testing & TDD

```bash
npm test                 # backend + frontend
npm run test:coverage    # with coverage reports
```

| Suite | Tests | Statements | Branches | Functions |
|---|---:|---:|---:|---:|
| **Backend**: Vitest + Supertest on a real SQLite test DB | **161 ✅** | **97.8%** | 90.5% | 94.5% |
| **Frontend**: Vitest + React Testing Library | **40 ✅** | 23.5% | 73.6% | 49.7% |

The full report, listing every test and per-file coverage, is in **[docs/test-report.md](docs/test-report.md)**.

**How the backend was built:** for every use case I wrote the failing spec first (red), wrote the minimum code to pass it (green), then refactored. The specs cover the cases that usually go wrong:
- two people racing for the last seats
- the admin changing the price after someone booked
- ticket counts sent as `"2"` or `2.5`
- two simultaneous cancel requests
- tampered or expired JWTs
- a role claimed in the token that differs from the database
- CSV formula injection
- reminders that must not repeat

**Test isolation:** a fresh SQLite `test.db` is created for each run and every table is wiped before each test. "Now" is a fixed, injectable clock.

**Frontend tests** focus on behaviour users depend on:
- the Book button is disabled when the event is sold out or has started
- Cancel only appears where it's allowed
- the confirmation dialog appears before cancelling
- form validation
- New York time-zone maths across daylight saving
- the calendar grid and the `.ics` export

**Commit history:** [docs/commit-guide.md](docs/commit-guide.md) lists the project's 87 small commits in order: `test:` (red) before `feat:` (green), each with the AI co-author trailer.

---

## 🗂️ Project structure

```
.
├── backend/
│   ├── prisma/              schema.prisma · seed.ts
│   ├── src/                 app · context · config · lib · middleware · modules/*
│   └── tests/               one spec per use case · helpers · setup
├── frontend/
│   └── src/
│       ├── components/      ui/ · layout/ · events/ · tickets/ · CommandPalette
│       ├── hooks/           TanStack Query hooks per API area
│       ├── lib/             api client · auth · format · timezone · poster · ics · pdf
│       └── pages/           attendee pages · admin/
├── docs/                    design spec · plan · test report · commit guide · screenshots
└── prompts/                 AI chat history
```

---

## 🧭 Design decisions & trade-offs

| Decision | Why |
|---|---|
| **SQLite + Prisma** | A real, persistent database with zero setup for reviewers; Prisma keeps queries type-safe. Moving to PostgreSQL only means changing the `provider` setting. |
| **Every event route needs login** | The kata lists the event endpoints under "Protected". Visitors who aren't logged in get a landing page and a sign-in prompt. |
| **No booking fees** | My Figma shows a fee line, but the kata defines total = ticket price × tickets, so the UI states "Booking fees: None". |
| **The waitlist notifies; it doesn't auto-book** | Nobody is charged for something they didn't confirm. |
| **Honest scarcity** | "Only N left" is computed from real data and never used as a marketing trick. |
| **Venue time zone** | Events happen in New York, so times show in New York time for everyone. Without this, a 7 PM concert showed as "4:30 AM" for viewers in India. |
| **Generated posters instead of stock photos** | No copyright, hosting or broken images, and every event still looks distinct. Admins can still paste an image URL. |
| **One use case per file** | Clear responsibilities, easy dependency injection, and a commit history that tells the TDD story. |

**What I'd add next:** real-time seat updates (WebSockets), email delivery for notifications, multiple ticket tiers and seat maps, payments (e.g. Stripe test mode), refresh tokens, and end-to-end tests with Playwright.

---

## 🤖 My AI Usage

### Tools

- **Claude Code** by Anthropic (model: **Claude Opus 5.5**), used in the Claude desktop app with its built-in browser for previewing the app.

### How I used it

1. **Understanding the brief.** I gave Claude the assessment PDF, my Figma prototype link and my list of extra features. It went through all 48 Figma frames, summarised the requirements, and asked me the decisions that were mine to make. I chose **SQLite** for zero-setup reviews, and chose to **make every git commit myself** from a written guide.
2. **Design before code.** Claude wrote a design spec and a task-by-task TDD plan (`docs/superpowers/`). I reviewed them before any code was written.
3. **Test-driven backend.** For each use case Claude wrote the failing Vitest/Supertest specs, ran them to see them fail, then wrote the implementation until they passed. I asked for edge cases beyond the kata (race conditions, price changes after booking, CSV injection) and checked that the rules matched the PDF exactly.
4. **Frontend from Figma.** Claude turned my Figma screens into React and Tailwind components and added the extras I wanted (wallet, QR tickets, waitlist, calendar, admin console), plus creative touches like generated posters, night mode and the command palette.
5. **Debugging.** Claude found and fixed real problems along the way:
   - an `npm install` that looped forever (Prisma CLI and client in different workspace folders)
   - npm 11 blocking install scripts
   - Prisma refusing destructive commands from an AI agent (we switched to deleting only the throwaway test database)
   - a port clash with the preview tool
   - SVG charts ignoring CSS variables
   - Node 26 hiding jsdom's `localStorage`
   - event times showing in the viewer's time zone instead of the venue's
6. **Verification.** Claude ran the full suites and production build, then clicked through the app in a browser: registering, booking, cancelling, reviewing, joining the waitlist, adding seats, bulk publishing, editing and deleting events, and QR check-in. It also took the screenshots in this README.
7. **Documentation.** Claude drafted this README, the test report and the step-by-step commit guide. I reviewed and edited them.

### Reflection

AI changed *where* I spent my time. Instead of typing boilerplate, I spent it on decisions and review: which database, which features matter, how strict the rules should be, and whether the UI matched my design. Asking for **failing tests first** was the most valuable habit, because it turned each line of the kata into a concrete, checkable spec and surfaced edge cases I wouldn't have listed myself, such as two people buying the last seat at once.

AI wasn't a substitute for judgement. It flagged trade-offs I had to decide on, such as dropping the Figma's fee line to respect the kata's pricing rule, and showing event times in the venue's time zone. I checked its output against the requirements and in the running app rather than trusting it blindly. Every commit where AI helped carries a `Co-authored-by` trailer, and the full chat history is in [`prompts/`](prompts/).

---

<div align="center">
<sub>Built for the Incubyte TDD Kata · Made for going out.</sub>
</div>
