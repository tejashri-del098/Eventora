# Commit guide

A step-by-step list of small commits that tells the story of how Eventora was built: **tests first, then the code that makes them pass** (red → green), backend first, then the frontend, then docs. Every commit carries the AI co-author trailer the assessment asks for.

## Before you start

```bash
git init
git branch -M main
```

Run the steps in order. Each step stages **only** the listed files, so the history shows the failing test landing before its implementation. Copy each block into your terminal as-is.

> **How this was produced:** the code was written test-first in that order, and this guide replays the order from the finished files. Shared wiring files (`backend/src/app.ts`, `frontend/src/App.tsx`, and a few routers) are committed once, in their final form, at the first step that needs them, so some early snapshots reference modules that arrive a few commits later. The final commit is the one that was fully verified (`npm test`, 201 tests passing).

After the last step, push to GitHub:

```bash
git remote add origin https://github.com/<your-username>/eventora.git
git push -u origin main
```

---


## Project setup

### 01. `chore: initialise Eventora monorepo with npm workspaces`

```bash
git add package.json \
  package-lock.json \
  .gitignore
git commit -m "chore: initialise Eventora monorepo with npm workspaces" -m "Root package with backend/frontend workspaces, shared scripts (setup, dev, test) and the npm allowScripts list Prisma and esbuild need." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 02. `docs: add Eventora design spec and implementation plan`

```bash
git add docs/superpowers/specs/2026-12-12-eventora-design.md \
  docs/superpowers/plans/2026-12-12-eventora.md
git commit -m "docs: add Eventora design spec and implementation plan" -m "Captures the kata requirements, the Figma-based UI direction, the extra features and the TDD task plan before any code is written." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```


## Backend foundation

### 03. `chore(backend): scaffold Express + TypeScript + Prisma (SQLite) project`

```bash
git add backend/package.json \
  backend/tsconfig.json \
  backend/vitest.config.ts \
  backend/.env.example \
  backend/prisma/schema.prisma
git commit -m "chore(backend): scaffold Express + TypeScript + Prisma (SQLite) project" -m "Adds the backend package, TypeScript and Vitest config, env example and the Prisma schema for users, events, bookings, saved events, waitlist, reviews and notifications." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 04. `test(backend): add SQLite test harness and failing specs for health, money and clock`

```bash
git add backend/tests/setup/globalSetup.ts \
  backend/tests/setup/perTest.ts \
  backend/tests/helpers/testDb.ts \
  backend/tests/helpers/testApp.ts \
  backend/tests/helpers/factories.ts \
  backend/tests/health.test.ts \
  backend/tests/lib/money.test.ts \
  backend/tests/lib/clock.test.ts
git commit -m "test(backend): add SQLite test harness and failing specs for health, money and clock" -m "Red: a fresh test.db is built per run and wiped before every test. Specs cover the health route, 404/JSON error bodies, cents conversion and the injectable clock." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 05. `feat(backend): add app factory, typed errors, validation and money helpers`

```bash
git add backend/src/app.ts \
  backend/src/server.ts \
  backend/src/context.ts \
  backend/src/config/env.ts \
  backend/src/lib/clock.ts \
  backend/src/lib/errors.ts \
  backend/src/lib/money.ts \
  backend/src/middleware/errorHandler.ts \
  backend/src/middleware/validate.ts
git commit -m "feat(backend): add app factory, typed errors, validation and money helpers" -m "Green: createApp(ctx) receives its database and clock, a single error handler returns { error: { code, message } }, and Zod validation errors become 400 VALIDATION_ERROR.

Note: app.ts is committed in its final form, so it already mounts routers that arrive in later commits." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```


## Authentication

### 06. `test(auth): add failing specs for user registration`

```bash
git add backend/tests/auth/register.test.ts
git commit -m "test(auth): add failing specs for user registration" -m "Red: 201 with token, bcrypt hash stored, email normalised, duplicate email 409 EMAIL_TAKEN, field validation, and no self-assigned ADMIN role." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 07. `feat(auth): implement POST /api/auth/register with hashed passwords`

```bash
git add backend/src/modules/auth/schemas.ts \
  backend/src/modules/auth/tokens.ts \
  backend/src/modules/auth/registerUser.ts \
  backend/src/modules/auth/routes.ts
git commit -m "feat(auth): implement POST /api/auth/register with hashed passwords" -m "Green: Zod schema, bcrypt hashing and JWT issuing. Registration always creates a USER." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 08. `test(auth): add failing specs for login`

```bash
git add backend/tests/auth/login.test.ts
git commit -m "test(auth): add failing specs for login" -m "Red: correct credentials return a JWT; wrong password and unknown email return the same 401 INVALID_CREDENTIALS message." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 09. `feat(auth): implement POST /api/auth/login`

```bash
git add backend/src/modules/auth/loginUser.ts
git commit -m "feat(auth): implement POST /api/auth/login" -m "Green: constant error message to avoid account enumeration." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 10. `test(auth): add failing specs for the JWT guard and /me`

```bash
git add backend/tests/auth/middleware.test.ts
git commit -m "test(auth): add failing specs for the JWT guard and /me" -m "Red: missing, malformed, forged and expired tokens are 401; deleted users are 401; the role always comes from the database." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 11. `feat(auth): add requireAuth/requireAdmin middleware and GET /api/auth/me`

```bash
git add backend/src/middleware/auth.ts
git commit -m "feat(auth): add requireAuth/requireAdmin middleware and GET /api/auth/me" -m "Green: the user is re-loaded on every request so role changes and deletions apply immediately." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```


## Events

### 12. `test(events): add failing specs for admin event creation`

```bash
git add backend/tests/events/createEvent.test.ts
git commit -m "test(events): add failing specs for admin event creation" -m "Red: admin-only, all required fields, case-insensitive unique event code (409 DUPLICATE_EVENT_CODE) and validation of price, seats, date and category." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 13. `feat(events): implement POST /api/events with unique event codes`

```bash
git add backend/src/modules/events/schemas.ts \
  backend/src/modules/events/mapper.ts \
  backend/src/modules/events/findEvent.ts \
  backend/src/modules/events/createEvent.ts \
  backend/src/modules/events/routes.ts
git commit -m "feat(events): implement POST /api/events with unique event codes" -m "Green: event schemas, DTO mapper (prices in cents internally), findEventOrThrow helper and the events router." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 14. `test(events): add failing specs for listing upcoming events`

```bash
git add backend/tests/events/listUpcomingEvents.test.ts
git commit -m "test(events): add failing specs for listing upcoming events" -m "Red: only published events that haven't started, soonest first, with sold-out flags." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 15. `feat(events): implement GET /api/events for upcoming published events`

```bash
git add backend/src/modules/events/listUpcomingEvents.ts
git commit -m "feat(events): implement GET /api/events for upcoming published events" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 16. `test(events): add failing specs for event details`

```bash
git add backend/tests/events/getEvent.test.ts
git commit -m "test(events): add failing specs for event details" -m "Red: personal flags (saved, waitlist, review), 404 for unknown ids, drafts visible to admins only." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 17. `feat(events): implement GET /api/events/:id`

```bash
git add backend/src/modules/events/getEvent.ts
git commit -m "feat(events): implement GET /api/events/:id" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 18. `test(events): add failing specs for search filters`

```bash
git add backend/tests/events/searchEvents.test.ts
git commit -m "test(events): add failing specs for search filters" -m "Red: name, venue/city, category, inclusive date range, inclusive price range, AND-combination, sorting and validation." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 19. `feat(events): implement GET /api/events/search with combinable filters`

```bash
git add backend/src/modules/events/searchEvents.ts
git commit -m "feat(events): implement GET /api/events/search with combinable filters" -m "Green: started events are never returned even when 'from' is in the past." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 20. `test(events): add failing specs for updating events`

```bash
git add backend/tests/events/updateEvent.test.ts
git commit -m "test(events): add failing specs for updating events" -m "Red: partial updates, code uniqueness on change, capacity can't drop below tickets sold (422 CAPACITY_BELOW_SOLD)." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 21. `feat(events): implement PUT /api/events/:id with code and capacity guards`

```bash
git add backend/src/modules/events/updateEvent.ts
git commit -m "feat(events): implement PUT /api/events/:id with code and capacity guards" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 22. `test(events): add failing specs for deleting events`

```bash
git add backend/tests/events/deleteEvent.test.ts
git commit -m "test(events): add failing specs for deleting events" -m "Red: admins can delete, but not while customers hold confirmed tickets for an upcoming event (409 EVENT_HAS_BOOKINGS)." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 23. `feat(events): implement DELETE /api/events/:id protecting active bookings`

```bash
git add backend/src/modules/events/deleteEvent.ts
git commit -m "feat(events): implement DELETE /api/events/:id protecting active bookings" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 24. `test(events): add failing specs for adding seats`

```bash
git add backend/tests/events/addSeats.test.ts
git commit -m "test(events): add failing specs for adding seats" -m "Red: { seats: 50 } raises available and total seats; 0, negatives, fractions and strings are rejected with no change." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 25. `feat(events): implement POST /api/events/:id/add-seats`

```bash
git add backend/src/modules/events/addSeats.ts
git commit -m "feat(events): implement POST /api/events/:id/add-seats" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```


## Bookings

### 26. `test(bookings): add failing spec for ticket code format`

```bash
git add backend/tests/lib/ticketCode.test.ts
git commit -m "test(bookings): add failing spec for ticket code format" -m "Red: EVT-YYMMDD-XXXX without ambiguous characters." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 27. `feat(bookings): add human-friendly ticket code generator`

```bash
git add backend/src/lib/ticketCode.ts
git commit -m "feat(bookings): add human-friendly ticket code generator" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 28. `test(bookings): add failing specs for booking tickets and seat rules`

```bash
git add backend/tests/bookings/bookTickets.test.ts
git commit -m "test(bookings): add failing specs for booking tickets and seat rules" -m "Red: complete booking record, whole-number ticket counts, no overbooking, no past or draft events, seats unchanged on failure, a race for the last seats, and price locked at booking time." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 29. `feat(bookings): implement POST /api/events/:id/book with atomic seat decrement`

```bash
git add backend/src/modules/bookings/schemas.ts \
  backend/src/modules/bookings/mapper.ts \
  backend/src/modules/bookings/bookTickets.ts \
  backend/src/modules/bookings/routes.ts
git commit -m "feat(bookings): implement POST /api/events/:id/book with atomic seat decrement" -m "Green: seats are claimed with a conditional UPDATE (seatsAvailable >= tickets) inside a transaction, so concurrent bookings can never oversell." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 30. `test(bookings): add failing specs for my bookings and booking details`

```bash
git add backend/tests/bookings/listMyBookings.test.ts \
  backend/tests/bookings/getBooking.test.ts
git commit -m "test(bookings): add failing specs for my bookings and booking details" -m "Red: only my bookings, newest first, canCancel flags; other people's bookings are hidden behind 404." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 31. `feat(bookings): implement GET /api/bookings/me and GET /api/bookings/:id`

```bash
git add backend/src/modules/bookings/listMyBookings.ts \
  backend/src/modules/bookings/getBooking.ts
git commit -m "feat(bookings): implement GET /api/bookings/me and GET /api/bookings/:id" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 32. `test(bookings): add failing specs for cancellation rules`

```bash
git add backend/tests/bookings/cancelBooking.test.ts
git commit -m "test(bookings): add failing specs for cancellation rules" -m "Red: owner only (403 NOT_BOOKING_OWNER), before start only, never twice (409), seats restored exactly once even for simultaneous requests." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 33. `feat(bookings): implement POST /api/bookings/:id/cancel restoring seats`

```bash
git add backend/src/modules/bookings/cancelBooking.ts
git commit -m "feat(bookings): implement POST /api/bookings/:id/cancel restoring seats" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```


## Extra features (backend)

### 34. `test(notifications): add failing specs for the notification center`

```bash
git add backend/tests/notifications/notifications.test.ts
git commit -m "test(notifications): add failing specs for the notification center" -m "Red: booking/cancel notifications, event-change alerts for ticket holders only, one 48-hour reminder per booking, unread count, mark read / read all." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 35. `feat(notifications): add in-app notifications for bookings, changes and reminders`

```bash
git add backend/src/modules/notifications/notify.ts \
  backend/src/modules/notifications/listNotifications.ts \
  backend/src/modules/notifications/markRead.ts \
  backend/src/modules/notifications/routes.ts
git commit -m "feat(notifications): add in-app notifications for bookings, changes and reminders" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 36. `test(saved): add failing specs for saved events`

```bash
git add backend/tests/saved/saved.test.ts
git commit -m "test(saved): add failing specs for saved events" -m "Red: save, list newest first, no duplicates, remove, privacy." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 37. `feat(saved): implement saved events (wishlist)`

```bash
git add backend/src/modules/saved/savedEvents.ts \
  backend/src/modules/saved/routes.ts
git commit -m "feat(saved): implement saved events (wishlist)" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 38. `test(waitlist): add failing specs for the smart waitlist`

```bash
git add backend/tests/waitlist/waitlist.test.ts
git commit -m "test(waitlist): add failing specs for the smart waitlist" -m "Red: only for sold-out events, queue positions, no duplicates, leave, and one alert per person when seats come back." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 39. `feat(waitlist): implement waitlist with seat-release alerts`

```bash
git add backend/src/modules/waitlist/waitlist.ts \
  backend/src/modules/waitlist/routes.ts
git commit -m "feat(waitlist): implement waitlist with seat-release alerts" -m "Green: nobody is booked automatically." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 40. `test(reviews): add failing specs for verified reviews`

```bash
git add backend/tests/reviews/reviews.test.ts
git commit -m "test(reviews): add failing specs for verified reviews" -m "Red: only attendees with a confirmed booking, only after the event starts, one per person, 1–5 whole stars, average and distribution." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 41. `feat(reviews): implement event reviews and rating summary`

```bash
git add backend/src/modules/reviews/reviews.ts \
  backend/src/modules/reviews/routes.ts
git commit -m "feat(reviews): implement event reviews and rating summary" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 42. `test(recommendations): add failing specs for recommendations and trending`

```bash
git add backend/tests/recommendations/recommendations.test.ts
git commit -m "test(recommendations): add failing specs for recommendations and trending" -m "Red: category affinity from saved and booked events, skipping booked and sold-out events; popular events for new users." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 43. `feat(recommendations): add explainable recommendations and trending`

```bash
git add backend/src/modules/recommendations/recommendations.ts \
  backend/src/modules/recommendations/routes.ts
git commit -m "feat(recommendations): add explainable recommendations and trending" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```


## Admin (backend)

### 44. `test(admin): add failing specs for analytics overview`

```bash
git add backend/tests/admin/stats.test.ts
git commit -m "test(admin): add failing specs for analytics overview" -m "Red: revenue from confirmed bookings only, 30-day zero-filled series, top events and category split." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 45. `feat(admin): implement GET /api/admin/stats`

```bash
git add backend/src/modules/admin/getStats.ts \
  backend/src/modules/admin/routes.ts
git commit -m "feat(admin): implement GET /api/admin/stats" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 46. `test(admin): add failing specs for bulk event management`

```bash
git add backend/tests/admin/manageEvents.test.ts
git commit -m "test(admin): add failing specs for bulk event management" -m "Red: drafts and past events listed, search/sort, bulk publish/unpublish of exactly the selected ids." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 47. `feat(admin): implement admin event list and bulk status updates`

```bash
git add backend/src/modules/admin/manageEvents.ts
git commit -m "feat(admin): implement admin event list and bulk status updates" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 48. `test(admin): add failing specs for the attendee list`

```bash
git add backend/tests/admin/attendees.test.ts
git commit -m "test(admin): add failing specs for the attendee list" -m "Red." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 49. `feat(admin): implement attendee list per event`

```bash
git add backend/src/modules/admin/attendees.ts
git commit -m "feat(admin): implement attendee list per event" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 50. `test(admin): add failing specs for bookings CSV export`

```bash
git add backend/tests/admin/exportCsv.test.ts
git commit -m "test(admin): add failing specs for bookings CSV export" -m "Red: exact header, quoting and protection against spreadsheet formula injection." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 51. `feat(admin): implement bookings CSV export`

```bash
git add backend/src/modules/admin/exportBookingsCsv.ts
git commit -m "feat(admin): implement bookings CSV export" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 52. `test(admin): add failing specs for QR ticket check-in`

```bash
git add backend/tests/admin/checkIn.test.ts
git commit -m "test(admin): add failing specs for QR ticket check-in" -m "Red: valid, already checked in (with original time), cancelled, unknown and wrong-event tickets; preview without check-in." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 53. `feat(admin): implement ticket check-in with duplicate protection`

```bash
git add backend/src/modules/admin/checkIn.ts
git commit -m "feat(admin): implement ticket check-in with duplicate protection" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 54. `chore(backend): add demo seed data`

```bash
git add backend/prisma/seed.ts
git commit -m "chore(backend): add demo seed data" -m "Admin and attendee accounts, 17 New York events (past, sold out, almost full, draft), ~300 bookings over 30 days, reviews, saved events and a waitlist." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```


## Frontend foundation

### 55. `chore(web): scaffold Vite + React + Tailwind v4 app`

```bash
git add frontend/package.json \
  frontend/tsconfig.json \
  frontend/vite.config.ts \
  frontend/index.html \
  frontend/public/favicon.svg \
  frontend/src/main.tsx \
  frontend/src/index.css \
  frontend/src/test/setup.ts
git commit -m "chore(web): scaffold Vite + React + Tailwind v4 app" -m "Vite dev proxy to the API, Vitest + Testing Library setup, Plus Jakarta Sans, and day/night colour tokens from the Figma design." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 56. `feat(web): add Eventora UI primitives`

```bash
git add frontend/src/components/ui/Button.tsx \
  frontend/src/components/ui/Spinner.tsx \
  frontend/src/components/ui/Field.tsx \
  frontend/src/components/ui/Badge.tsx \
  frontend/src/components/ui/Card.tsx \
  frontend/src/components/ui/Modal.tsx \
  frontend/src/components/ui/Skeleton.tsx \
  frontend/src/components/ui/EmptyState.tsx \
  frontend/src/components/ui/Toast.tsx
git commit -m "feat(web): add Eventora UI primitives" -m "Buttons, fields, badges, cards, accessible modal, skeletons, empty states and toasts." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 57. `test(web): add failing specs for formatters and venue time zone helpers`

```bash
git add frontend/src/lib/format.test.ts \
  frontend/src/lib/timezone.test.ts
git commit -m "test(web): add failing specs for formatters and venue time zone helpers" -m "Red: prices, countdowns, and New York wall-time conversion across daylight saving." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 58. `feat(web): add API client, shared types, formatters and time zone helpers`

```bash
git add frontend/src/lib/types.ts \
  frontend/src/lib/api.ts \
  frontend/src/lib/format.ts \
  frontend/src/lib/timezone.ts
git commit -m "feat(web): add API client, shared types, formatters and time zone helpers" -m "Green: event times always render in the venue's time zone (New York), not the viewer's." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 59. `feat(web): add auth context and night mode`

```bash
git add frontend/src/lib/auth.tsx \
  frontend/src/lib/theme.ts
git commit -m "feat(web): add auth context and night mode" -m "Session restore, logout on 401, theme follows the system until chosen." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 60. `test(web): add failing specs for registration form validation`

```bash
git add frontend/src/pages/Register.test.tsx \
  frontend/src/test/utils.tsx
git commit -m "test(web): add failing specs for registration form validation" -m "Red: inline errors, no request for invalid input, 409 message." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 61. `feat(web): add landing, login and register pages`

```bash
git add frontend/src/pages/Landing.tsx \
  frontend/src/pages/AuthLayout.tsx \
  frontend/src/pages/Login.tsx \
  frontend/src/pages/Register.tsx \
  frontend/src/pages/NotFound.tsx
git commit -m "feat(web): add landing, login and register pages" -m "Green: split layout from the Figma with the 'Good nights start here.' panel." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 62. `feat(web): add responsive header, mobile menu, route guards and routes`

```bash
git add frontend/src/components/layout/Logo.tsx \
  frontend/src/components/layout/SiteHeader.tsx \
  frontend/src/components/layout/SiteFooter.tsx \
  frontend/src/components/layout/AppLayout.tsx \
  frontend/src/components/layout/ProtectedRoute.tsx \
  frontend/src/App.tsx
git commit -m "feat(web): add responsive header, mobile menu, route guards and routes" -m "Note: App.tsx is committed in its final form and references pages added in later commits." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```


## Discover & book

### 63. `feat(web): add generative event posters`

```bash
git add frontend/src/lib/poster.ts \
  frontend/src/components/events/EventPoster.tsx
git commit -m "feat(web): add generative event posters" -m "Each event without an image gets a unique, deterministic night-scene poster with a motif per category." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 64. `test(web): add failing specs for booking state, Book button and event card`

```bash
git add frontend/src/lib/eventState.test.ts \
  frontend/src/components/events/BookButton.test.tsx \
  frontend/src/components/events/EventCard.test.tsx
git commit -m "test(web): add failing specs for booking state, Book button and event card" -m "Red: Book disabled when sold out or started, honest 'Only N left', heart toggle." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 65. `feat(web): add event card, Book/Save buttons and seat meter`

```bash
git add frontend/src/lib/eventState.ts \
  frontend/src/hooks/events.ts \
  frontend/src/components/events/BookButton.tsx \
  frontend/src/components/events/EventCard.tsx \
  frontend/src/components/events/SaveButton.tsx \
  frontend/src/components/events/SeatsMeter.tsx \
  frontend/src/components/events/RatingStars.tsx
git commit -m "feat(web): add event card, Book/Save buttons and seat meter" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 66. `test(web): add failing specs for date presets`

```bash
git add frontend/src/lib/dateRanges.test.ts
git commit -m "test(web): add failing specs for date presets" -m "Red: Tonight, This weekend and custom ranges in New York time." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 67. `feat(web): build Explore with URL-synced filters, recommendations and trending`

```bash
git add frontend/src/lib/dateRanges.ts \
  frontend/src/pages/Explore.tsx
git commit -m "feat(web): build Explore with URL-synced filters, recommendations and trending" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 68. `feat(web): build event detail page with waitlist, calendar export and reviews`

```bash
git add frontend/src/pages/EventDetail.tsx \
  frontend/src/hooks/reviews.ts
git commit -m "feat(web): build event detail page with waitlist, calendar export and reviews" -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 69. `feat(web): add ⌘K command palette`

```bash
git add frontend/src/components/CommandPalette.tsx
git commit -m "feat(web): add ⌘K command palette" -m "Jump to any upcoming event or page from the keyboard." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 70. `test(web): add failing specs for quantity stepper and calendar export`

```bash
git add frontend/src/components/ui/QuantityStepper.test.tsx \
  frontend/src/lib/ics.test.ts
git commit -m "test(web): add failing specs for quantity stepper and calendar export" -m "Red." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 71. `feat(web): add two-step checkout with booking celebration`

```bash
git add frontend/src/components/ui/QuantityStepper.tsx \
  frontend/src/lib/ics.ts \
  frontend/src/hooks/bookings.ts \
  frontend/src/pages/Checkout.tsx \
  frontend/src/pages/BookingComplete.tsx
git commit -m "feat(web): add two-step checkout with booking celebration" -m "Green: total = price × tickets with no fees; confirm button locks while pending; ticket 'prints' with confetti (reduced-motion aware)." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```


## Tickets & planning

### 72. `test(web): add failing specs for My bookings`

```bash
git add frontend/src/pages/MyBookings.test.tsx
git commit -m "test(web): add failing specs for My bookings" -m "Red: Cancel only where allowed, tab filters, confirmation dialog, empty state." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 73. `feat(web): add My bookings with safe cancellation`

```bash
git add frontend/src/pages/bookingStatus.ts \
  frontend/src/pages/MyBookings.tsx
git commit -m "feat(web): add My bookings with safe cancellation" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 74. `feat(web): add Event Wallet and QR digital tickets with PDF download`

```bash
git add frontend/src/components/tickets/TicketQR.tsx \
  frontend/src/components/tickets/Countdown.tsx \
  frontend/src/lib/ticketPdf.ts \
  frontend/src/pages/Wallet.tsx \
  frontend/src/pages/Ticket.tsx
git commit -m "feat(web): add Event Wallet and QR digital tickets with PDF download" -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 75. `feat(web): add Saved events page`

```bash
git add frontend/src/pages/Saved.tsx
git commit -m "feat(web): add Saved events page" -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 76. `test(web): add failing spec for the month calendar grid`

```bash
git add frontend/src/pages/calendarGrid.test.ts
git commit -m "test(web): add failing spec for the month calendar grid" -m "Red." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 77. `feat(web): add event calendar with month navigation and list view`

```bash
git add frontend/src/pages/calendarGrid.ts \
  frontend/src/pages/Calendar.tsx
git commit -m "feat(web): add event calendar with month navigation and list view" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 78. `feat(web): add notification center with unread badge`

```bash
git add frontend/src/hooks/notifications.ts \
  frontend/src/pages/Notifications.tsx
git commit -m "feat(web): add notification center with unread badge" -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```


## Admin console

### 79. `feat(web): add admin layout and analytics overview`

```bash
git add frontend/src/components/layout/AdminLayout.tsx \
  frontend/src/hooks/admin.ts \
  frontend/src/lib/useThemeColors.ts \
  frontend/src/pages/admin/Overview.tsx
git commit -m "feat(web): add admin layout and analytics overview" -m "Dark sidebar from the Figma, KPI tiles, tickets-per-day chart and best sellers." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 80. `test(web): add failing specs for the admin event form`

```bash
git add frontend/src/pages/admin/EventForm.test.ts
git commit -m "test(web): add failing specs for the admin event form" -m "Red." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 81. `feat(web): add event management with bulk actions, CSV export and add/edit form`

```bash
git add frontend/src/pages/admin/ManageEvents.tsx \
  frontend/src/pages/admin/EventForm.tsx
git commit -m "feat(web): add event management with bulk actions, CSV export and add/edit form" -m "Green." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 82. `feat(web): add seat management and attendee list`

```bash
git add frontend/src/pages/admin/EventPicker.tsx \
  frontend/src/pages/admin/SeatManagement.tsx \
  frontend/src/pages/admin/Attendees.tsx
git commit -m "feat(web): add seat management and attendee list" -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 83. `feat(web): add QR ticket check-in scanner`

```bash
git add frontend/src/pages/admin/CheckIn.tsx
git commit -m "feat(web): add QR ticket check-in scanner" -m "Camera scanning with jsQR plus manual entry; every result state is shown." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```


## Documentation

### 84. `docs: add test report`

```bash
git add docs/test-report.md
git commit -m "docs: add test report" -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 85. `docs: add application screenshots`

```bash
git add docs/screenshots
git commit -m "docs: add application screenshots" -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 86. `docs: add README with setup, API reference and My AI Usage`

```bash
git add README.md \
  docs/commit-guide.md
git commit -m "docs: add README with setup, API reference and My AI Usage" -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```

### 87. `docs: add AI chat history`

```bash
git add prompts
git commit -m "docs: add AI chat history" -m "Unedited Claude Code session log, as required by the assessment." -m "Co-authored-by: Claude Opus 5.5 <noreply@anthropic.com>"
```
