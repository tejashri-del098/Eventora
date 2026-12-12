# Eventora — Event Ticket Booking System (Design)

Date: 2026-12-12
Source: Incubyte "TDD Kata: Event Ticket Booking System" PDF + Eventora Figma prototype (48 frames) + user's feature list.

## 1. Intent

Build a full-stack event ticketing app for the Incubyte assessment that:
- meets every required endpoint and business rule exactly (that's what gets graded first),
- shows clear test-first development, especially on the backend,
- looks and feels like the Eventora Figma design, plus extra product features that make it memorable.

Who uses it: **attendees** (browse, save, book, hold tickets, review) and **admins** (manage events, seats, attendees, check-in, analytics).

### Goals
- 100% of the kata's API contract and business rules, covered by tests.
- Faithful implementation of the Figma visual language, responsive desktop → mobile.
- The user's 12 extra features + a few of my own (section 6).
- Zero-setup for reviewers: `npm install` → `npm run setup` → `npm run dev`.

### Non-goals
- Real payments, real email/SMS delivery, multiple ticket tiers, seat maps.
- Deployment (optional bonus; can be added later).

### Anti-goals (would be failure even if it "works")
- Breaking a kata rule to fit a design detail (e.g. adding service fees that change `totalPrice`).
- Fake scarcity — "Only N left" must come from real data.
- An in-memory database.

## 2. Constraints

- Backend: Node.js + TypeScript + Express. Database: **SQLite** (user's choice), file-backed.
- Frontend: React + Tailwind (+ HTML5/CSS3), SPA.
- Token auth (JWT).
- **Git: the user does the commits.** I write code test-first; commit strategy is in section 10.
- Prompts/AI history export (`prompts/`) is the user's job — I can't export the session for them.

## 3. Approaches considered

| Option | Trade-off | Decision |
|---|---|---|
| **SQLite** via Prisma | No install for reviewers, real file DB, easy test DB reset. Fewer concurrency features. | **Chosen by user** |
| PostgreSQL via Prisma | Production-like, deploy-friendly; reviewers must install/run Postgres. | Rejected |
| NestJS instead of Express | More structure out of the box but heavier, more boilerplate to explain. | Rejected — Express + layered architecture shows SOLID more transparently |

ORM: **Prisma 6** with the SQLite provider (stable, works across Node 20–26 with no native build step; schema + migrations are readable). *My call.*

## 4. Architecture

```
/ (npm workspaces)
├── backend/      Express + TS + Prisma(SQLite) + Zod + JWT + Vitest/Supertest
├── frontend/     Vite + React + TS + Tailwind v4 + React Router + TanStack Query
├── docs/         design + plan + test report
└── README.md     setup, screenshots, "My AI Usage", test report
```

### Backend layers (SOLID)
`routes → controllers (HTTP only) → services (business rules) → repositories (Prisma)`
- Services receive dependencies via constructor (repos, `Clock`, `TicketCodeGenerator`, `NotificationService`) → unit-testable without HTTP, and "now" is injectable so past-event rules are deterministic in tests.
- Typed errors (`ValidationError 400`, `UnauthorizedError 401`, `ForbiddenError 403`, `NotFoundError 404`, `ConflictError 409`, `BusinessRuleError 422`) → one error middleware → `{ "error": { "code", "message", "details?" } }`.
- Zod schemas validate every request body / query.
- Money stored as integer cents; API exposes `price` as a decimal number (e.g. `42.5`).

### Testing
- **Unit tests** for services (pure business rules, fake repos/clock).
- **Integration tests** for every endpoint (Supertest against a real SQLite `test.db`, reset between tests).
- Frontend: Vitest + React Testing Library for key behaviour (Book button disabled states, quantity stepper, filters, cancel visibility).
- Coverage report via `vitest --coverage`; exported to `docs/test-report.md` for the README.

## 5. Data model

- **User** — id, name, email (unique), passwordHash (bcrypt), role `USER|ADMIN`, createdAt.
- **Event** — id, **code (unique)**, name, description, venue, city, category (`concert|conference|sports|theatre|comedy|festival|food|arts|other`), startsAt (UTC), priceCents, totalSeats, **seatsAvailable**, imageUrl?, status `PUBLISHED|DRAFT`, createdAt, updatedAt.
- **Booking** — id, ticketCode (unique, `EVT-YYMMDD-XXXX`), userId, eventId, tickets, unitPriceCents (price at booking), totalPriceCents, status `CONFIRMED|CANCELLED`, createdAt (booking time), cancelledAt?, checkedInAt?.
- **SavedEvent** — (userId, eventId) unique.
- **WaitlistEntry** — userId, eventId (unique pair), createdAt, notifiedAt?.
- **Review** — userId, eventId (unique pair), rating 1–5, comment, createdAt.
- **Notification** — userId, type (`BOOKING_CONFIRMED|BOOKING_CANCELLED|EVENT_REMINDER|WAITLIST_SEATS|EVENT_UPDATED`), title, body, link, readAt?, createdAt.

## 6. Features

### 6.1 Required by the kata (all tested)

| Endpoint | Rule highlights |
|---|---|
| `POST /api/auth/register` | name/email/password(≥8) validated; duplicate email → 409; always role USER; returns JWT + user |
| `POST /api/auth/login` | bad creds → 401 (same message for unknown email / wrong password) |
| `GET /api/events` 🔒 | upcoming + published, sorted by date |
| `GET /api/events/search` 🔒 | `q` (name), `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice`, `sort` — combinable |
| `POST /api/events` 🔒👑 | duplicate code → 409 with clear message |
| `PUT /api/events/:id` 🔒👑 | code change to an existing code → 409; 404 if missing |
| `DELETE /api/events/:id` 🔒👑 | 404 if missing |
| `POST /api/events/:id/book` 🔒 | `tickets` whole number ≥1 and ≤ seatsAvailable; past event → 422; seats unchanged on any failure; atomic decrement (conditional update in a transaction, so two simultaneous bookings can't oversell); stores user, event, tickets, total = unit price × tickets, booking time, status CONFIRMED |
| `POST /api/events/:id/add-seats` 🔒👑 | `seats` whole number ≥1; raises seatsAvailable and totalSeats |
| `GET /api/bookings/me` 🔒 | user's bookings with event info, newest first |
| `POST /api/bookings/:id/cancel` 🔒 | only owner (else 403); only before event start (422); not twice (409); returns tickets to seatsAvailable |

🔒 = JWT required (the PDF lists all event endpoints under "Protected", so GET is protected too). 👑 = admin only (403 for users).

### 6.2 User's extra features

1. **Saved events** — heart on every card; `POST/DELETE /api/events/:id/save`, `GET /api/saved`; Saved page with remove.
2. **Digital tickets + QR** — each booking has a ticket code encoded as a QR; ticket page (Figma "Your digital ticket"); **Download PDF** (client-side, jsPDF + QR image).
3. **Recommendations** — `GET /api/events/recommended`: score upcoming events by categories the user saved/booked, then by popularity; "Recommended for you" + "Trending" (most tickets sold) rows on Explore. No AI, explainable ("Because you saved 2 music events").
4. **Live seat availability** — seats-left bar on cards/detail; "Only N left" when ≤10% or ≤10 seats (real data); Sold-out and Started badges; refetch after booking/cancel.
5. **Calendar view** — month grid with dots for events/booked events, select a day to list events; **Add to calendar (.ics download)** per booking.
6. **Reviews & ratings** — `GET/POST /api/events/:id/reviews`; only users with a confirmed booking for an event that has already started; one per user (409); average + distribution bars.
7. **Advanced analytics (admin Overview)** — revenue, tickets sold, seats remaining, bookings over last 30 days (line), top events, category split, per-event sell-through.
8. **Bulk event management** — admin table with search/filter/sort (date, popularity, bookings), multi-select → publish/unpublish; **Export bookings CSV**.
9. **QR ticket verification** — admin check-in: camera scan (jsQR) or manual code entry → Valid / Already checked in (with time) / Cancelled / Not found / Wrong event; confirm sets `checkedInAt`.
10. **Smart waitlist** — join only when sold out; when a cancellation (or admin add-seats) frees seats, everyone waiting gets a `WAITLIST_SEATS` notification (first-come order, no auto-booking so nobody is charged unexpectedly).
11. **Notification center** — bell with unread count; list, mark read / mark all read. Generated on booking, cancel, waitlist seats, admin change to time/venue of an event you hold tickets for, and reminders for your events in the next 48h (created when notifications are fetched, never duplicated).
12. **My Event Wallet** — Upcoming / Past tickets, QR access, PDF download.

Plus the admin screens from Figma: **Seat management** (capacity, booked, available, add seats) and **Attendees** list per event.

### 6.3 My additions (creative layer)
- **Night mode** — light/dark theme toggle matching the "Good nights start here" vibe (persisted locally).
- **Generative event posters** — when an event has no image, render a unique gradient/shape poster from its code + category, so the app looks rich with zero image hosting. Admin can still paste an image URL.
- **Ticket countdown** — "Starts in 2d 4h" on wallet/ticket.
- **Quick filters** — "Tonight", "This weekend", "Under $25" chips.
- **Booking celebration** — confetti burst + ticket "print" animation on the Booking complete screen (respects reduced-motion).
- **Command palette** (⌘K / Ctrl+K) — jump to any event or page.

## 7. Screens (from Figma, adapted)

Public: Landing (hero "Go out. Feel more.", featured categories, CTA to sign in) · Login · Register (split layout with image panel; inline validation).
Attendee: Explore (search bar, category/date/price filters, sort, card grid, Recommended & Trending rows) · Event detail (hero, when/where, about, booking card with price + seats + Book / Save / Join waitlist, reviews) · Checkout step 1 (quantity stepper, order summary — **no service fees**: total = price × tickets) · Step 2 Booking complete · My bookings (All/Confirmed/Completed/Cancelled tabs, cancel confirmation) · Wallet · Digital ticket · Saved · Calendar · Notifications · Waitlist state on detail · Reviews.
Admin (dark sidebar): Overview · Manage events (+ add/edit form, delete confirm) · Seat management · Attendees · QR check-in.

Visual language from Figma: indigo primary (~#4F46E5), lavender page bg (~#F6F6FB), white 16px-radius cards with hairline borders, Plus Jakarta Sans, uppercase indigo eyebrow labels, green/indigo/red status pills, deep navy (#1E1B4B-ish) hero & admin sidebar. Mobile: hamburger menu, stacked cards.

"Book" button disabled when sold out or started (kata requirement), with a reason label.

## 8. Auth & roles
- JWT (HS256, 7-day expiry) in `Authorization: Bearer`; frontend keeps it in localStorage, attaches via an API client, logs out on 401.
- Admin accounts come from the seed script (registration never creates admins). Seed: `admin@eventora.dev` and `alex@eventora.dev` with documented demo passwords, plus ~16 events across categories, some past (for reviews/past tickets), one sold out (for waitlist), and sample bookings.

## 9. Error UX
Every form shows server messages inline (e.g. "Only 3 seats left — choose 3 or fewer"), toasts for success, skeleton loaders, empty states with a next action (copy from Figma: "Nothing saved yet…").

## 10. Process
- Build backend in slices: for each rule → write failing test → minimal code → refactor.
- **Commits (decided: user does all git).** I never run git. I maintain `docs/commit-guide.md`: an ordered list of every small commit — step number, exact `git add` file list, full commit message (conventional-commit style, test-first `test:` → `feat:` → `refactor:` pairs, with the `Co-authored-by` AI trailer). To make test-first commits reproducible from the final files, the backend is organised one use case per file (e.g. `bookTickets.ts`) with one test file per use case, so a "red" commit adds only the test file and the "green" commit adds the implementation file. Shared files that grow over time (routers, app wiring) are called out in the guide with the exact lines to add at that step.
- README: overview, setup, demo accounts, screenshots (I'll capture them with the browser), API table, "My AI Usage" draft for the user to edit, link to test report.

## 11. Left to the builder
- Exact component breakdown, folder names inside `src/`, chart library choice (Recharts), icon set (lucide-react).
- Copy text beyond what Figma shows.
