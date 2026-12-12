# Test report

Generated on 2026-12-12 by running both suites locally (Node 26, macOS).

| Suite | Test files | Tests | Result | Statements | Branches | Functions |
|---|---:|---:|---|---:|---:|---:|
| Backend (Vitest + Supertest, real SQLite test DB) | 28 | 161 | ✅ all passing | 97.82% | 90.52% | 94.49% |
| Frontend (Vitest + React Testing Library, jsdom) | 12 | 40 | ✅ all passing | 23.5% | 73.64% | 49.71% |
| **Total** | **40** | **201** | ✅ | | | |

The backend holds every business rule, so it was built test-first and is covered almost completely.
Frontend tests cover the behaviour users depend on (Book button disabled states, cancel visibility,
validation, time-zone and calendar maths, the .ics export) rather than every page, so its overall
statement coverage is lower.

## How to reproduce

```bash
npm test                 # both suites
npm run test:coverage    # both suites with coverage (HTML reports in backend/coverage and frontend/coverage)
```

## Backend coverage by file

```
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
All files          |   97.82 |    90.52 |   94.49 |   97.82 |                   
 src               |      70 |    66.66 |      50 |      70 |                   
  app.ts           |     100 |      100 |     100 |     100 |                   
  context.ts       |       0 |        0 |       0 |       0 | 1-18              
 src/config        |     100 |        0 |     100 |     100 |                   
  env.ts           |     100 |        0 |     100 |     100 | 6-9               
 src/lib           |   97.29 |      100 |   93.75 |   97.29 |                   
  clock.ts         |     100 |      100 |     100 |     100 |                   
  errors.ts        |   95.12 |      100 |   85.71 |   95.12 | 19-20             
  money.ts         |     100 |      100 |     100 |     100 |                   
  ticketCode.ts    |     100 |      100 |     100 |     100 |                   
 src/middleware    |   95.65 |    82.85 |     100 |   95.65 |                   
  auth.ts          |     100 |    93.75 |     100 |     100 | 9                 
  errorHandler.ts  |   90.32 |    71.42 |     100 |   90.32 | 35-37             
  validate.ts      |     100 |       80 |     100 |     100 | 7                 
 src/modules/admin |     100 |    92.75 |      80 |     100 |                   
  attendees.ts     |     100 |      100 |     100 |     100 |                   
  checkIn.ts       |     100 |    93.33 |     100 |     100 | 52                
  getStats.ts      |     100 |    82.35 |     100 |     100 | 48-51             
  manageEvents.ts  |     100 |      100 |   57.14 |     100 |                   
  routes.ts        |     100 |      100 |     100 |     100 |                   
 src/modules/auth  |     100 |    86.95 |     100 |     100 |                   
  loginUser.ts     |     100 |      100 |     100 |     100 |                   
  registerUser.ts  |     100 |      100 |     100 |     100 |                   
  routes.ts        |     100 |      100 |     100 |     100 |                   
  schemas.ts       |     100 |      100 |     100 |     100 |                   
  tokens.ts        |     100 |    66.66 |     100 |     100 | 16,25-26          
  bookTickets.ts   |   98.55 |    85.71 |     100 |   98.55 | 84                
  cancelBooking.ts |     100 |    94.44 |     100 |     100 | 47                
  getBooking.ts    |     100 |      100 |     100 |     100 |                   
  mapper.ts        |     100 |    83.33 |     100 |     100 | 34                
  routes.ts        |     100 |      100 |     100 |     100 |                   
  schemas.ts       |     100 |      100 |     100 |     100 |                   
  addSeats.ts      |     100 |      100 |     100 |     100 |                   
  createEvent.ts   |     100 |      100 |     100 |     100 |                   
  deleteEvent.ts   |     100 |      100 |     100 |     100 |                   
  findEvent.ts     |     100 |      100 |     100 |     100 |                   
  getEvent.ts      |     100 |      100 |     100 |     100 |                   
  mapper.ts        |     100 |    91.66 |     100 |     100 | 73                
  routes.ts        |     100 |      100 |     100 |     100 |                   
  schemas.ts       |     100 |      100 |     100 |     100 |                   
  searchEvents.ts  |     100 |    88.46 |   85.71 |     100 | 12,21-22          
  updateEvent.ts   |     100 |    83.33 |     100 |     100 | 52,57-58          
  markRead.ts      |     100 |      100 |     100 |     100 |                   
  notify.ts        |     100 |    57.14 |     100 |     100 | 22,29-32          
  routes.ts        |     100 |      100 |     100 |     100 |                   
  routes.ts        |     100 |      100 |     100 |     100 |                   
  reviews.ts       |   96.22 |    92.85 |     100 |   96.22 | 40-41             
  routes.ts        |     100 |      100 |     100 |     100 |                   
 src/modules/saved |   95.91 |    93.75 |     100 |   95.91 |                   
  routes.ts        |     100 |      100 |     100 |     100 |                   
  savedEvents.ts   |   92.59 |    88.88 |     100 |   92.59 | 16-17             
  routes.ts        |     100 |      100 |     100 |     100 |                   
  waitlist.ts      |   96.15 |    81.25 |     100 |   96.15 | 21-22
```

`src/context.ts` and `src/config/env.ts` are wiring used only by the real server (`server.ts`); the tests
build their own context with a test database and a fixed clock.

## Backend tests (161)

**`tests/auth/register.test.ts`** (8)

- ✓ POST /api/auth/register > creates a USER account and returns a token
- ✓ POST /api/auth/register > stores a bcrypt hash, never the plain password
- ✓ POST /api/auth/register > normalises the email to trimmed lowercase
- ✓ POST /api/auth/register > rejects a duplicate email regardless of case with 409 EMAIL_TAKEN
- ✓ POST /api/auth/register > rejects missing name with VALIDATION_ERROR
- ✓ POST /api/auth/register > rejects invalid email with VALIDATION_ERROR
- ✓ POST /api/auth/register > rejects short password with VALIDATION_ERROR
- ✓ POST /api/auth/register > ignores any attempt to self-assign the ADMIN role

**`tests/reviews/reviews.test.ts`** (11)

- ✓ event reviews > lets an attendee review an event that has happened
- ✓ event reviews > only allows reviews after the event has started
- ✓ event reviews > only allows people with a confirmed booking to review
- ✓ event reviews > prevents duplicate reviews
- ✓ event reviews > rejects rating 0
- ✓ event reviews > rejects rating 6
- ✓ event reviews > rejects rating 3.5
- ✓ event reviews > rejects rating 5
- ✓ event reviews > summarises ratings with an average and distribution
- ✓ event reviews > tells the client when the viewer can review
- ✓ event reviews > returns an empty summary when there are no reviews, and 404 for unknown events

**`tests/bookings/bookTickets.test.ts`** (17)

- ✓ POST /api/events/:id/book > books tickets, decreases seats and stores a complete booking record
- ✓ POST /api/events/:id/book > rejects zero ticket counts and leaves seats unchanged
- ✓ POST /api/events/:id/book > rejects negative ticket counts and leaves seats unchanged
- ✓ POST /api/events/:id/book > rejects fractional ticket counts and leaves seats unchanged
- ✓ POST /api/events/:id/book > rejects a numeric string ticket counts and leaves seats unchanged
- ✓ POST /api/events/:id/book > rejects null ticket counts and leaves seats unchanged
- ✓ POST /api/events/:id/book > rejects missing ticket counts and leaves seats unchanged
- ✓ POST /api/events/:id/book > rejects more tickets than seats available with a clear message
- ✓ POST /api/events/:id/book > uses singular wording when only one seat is left
- ✓ POST /api/events/:id/book > allows booking exactly the remaining seats, which sells the event out
- ✓ POST /api/events/:id/book > rejects booking a sold-out event
- ✓ POST /api/events/:id/book > rejects booking an event that has already started
- ✓ POST /api/events/:id/book > rejects booking a draft event
- ✓ POST /api/events/:id/book > returns 404 for an unknown event
- ✓ POST /api/events/:id/book > requires authentication
- ✓ POST /api/events/:id/book > never oversells when two people race for the last seats
- ✓ POST /api/events/:id/book > keeps the price paid even if the admin changes the price later

**`tests/waitlist/waitlist.test.ts`** (7)

- ✓ smart waitlist > only allows joining when the event is sold out
- ✓ smart waitlist > gives people their place in line
- ✓ smart waitlist > rejects joining twice
- ✓ smart waitlist > lets me leave the waitlist and lists my waitlisted events
- ✓ smart waitlist > alerts everyone waiting, once, when a cancellation frees seats
- ✓ smart waitlist > alerts people waiting when an admin adds seats to a sold-out event
- ✓ smart waitlist > returns 404 for an unknown event

**`tests/events/searchEvents.test.ts`** (14)

- ✓ GET /api/events/search > matches the name case-insensitively and skips past events
- ✓ GET /api/events/search > matches venue or city
- ✓ GET /api/events/search > filters by category
- ✓ GET /api/events/search > filters by an inclusive date range (date-only "to" includes the whole day)
- ✓ GET /api/events/search > never returns started events even if "from" is in the past
- ✓ GET /api/events/search > filters by an inclusive price range
- ✓ GET /api/events/search > combines filters with AND
- ✓ GET /api/events/search > sorts by price descending
- ✓ GET /api/events/search > sorts by popularity (tickets sold)
- ✓ GET /api/events/search > returns an empty list when nothing matches
- ✓ GET /api/events/search > rejects unknown category with VALIDATION_ERROR
- ✓ GET /api/events/search > rejects min above max with VALIDATION_ERROR
- ✓ GET /api/events/search > rejects bad date with VALIDATION_ERROR
- ✓ GET /api/events/search > rejects bad sort with VALIDATION_ERROR

**`tests/notifications/notifications.test.ts`** (6)

- ✓ notification center > notifies me when my booking is confirmed and when I cancel it
- ✓ notification center > tells ticket holders when the admin changes the time or venue
- ✓ notification center > does not notify anyone for cosmetic edits such as the description
- ✓ notification center > creates one reminder for confirmed bookings starting within 48 hours, never twice
- ✓ notification center > lists newest first with an unread count, and supports mark-read and read-all
- ✓ notification center > cannot mark someone else’s notification as read

**`tests/saved/saved.test.ts`** (6)

- ✓ saved events (wishlist) > saves an event, lists it and flags it on the detail page
- ✓ saved events (wishlist) > lists the most recently saved first
- ✓ saved events (wishlist) > rejects saving the same event twice
- ✓ saved events (wishlist) > removes a saved event
- ✓ saved events (wishlist) > returns 404 when removing something not saved, or saving an unknown event
- ✓ saved events (wishlist) > keeps saved lists private to each user

**`tests/admin/checkIn.test.ts`** (6)

- ✓ QR ticket check-in > checks in a valid ticket once
- ✓ QR ticket check-in > flags a ticket that was already checked in, with the original time
- ✓ QR ticket check-in > rejects cancelled tickets, unknown codes and tickets for another event
- ✓ QR ticket check-in > accepts lowercase codes with surrounding spaces
- ✓ QR ticket check-in > previews a ticket without checking it in
- ✓ QR ticket check-in > is admin only

**`tests/events/createEvent.test.ts`** (11)

- ✓ POST /api/events > lets an admin create an event with all required fields
- ✓ POST /api/events > forbids normal users with 403
- ✓ POST /api/events > requires authentication
- ✓ POST /api/events > rejects a duplicate event code (case-insensitive) with a clear error
- ✓ POST /api/events > rejects missing name with VALIDATION_ERROR
- ✓ POST /api/events > rejects unknown category with VALIDATION_ERROR
- ✓ POST /api/events > rejects negative price with VALIDATION_ERROR
- ✓ POST /api/events > rejects zero seats with VALIDATION_ERROR
- ✓ POST /api/events > rejects fractional seats with VALIDATION_ERROR
- ✓ POST /api/events > rejects invalid date with VALIDATION_ERROR
- ✓ POST /api/events > rejects bad code characters with VALIDATION_ERROR

**`tests/bookings/cancelBooking.test.ts`** (6)

- ✓ POST /api/bookings/:id/cancel > cancels my booking and returns the tickets to the event
- ✓ POST /api/bookings/:id/cancel > only lets the person who booked cancel
- ✓ POST /api/bookings/:id/cancel > cannot cancel the same booking twice
- ✓ POST /api/bookings/:id/cancel > cannot cancel once the event has started
- ✓ POST /api/bookings/:id/cancel > returns 404 for an unknown booking
- ✓ POST /api/bookings/:id/cancel > two simultaneous cancels only restore seats once

**`tests/events/addSeats.test.ts`** (8)

- ✓ POST /api/events/:id/add-seats > increases seats available and total capacity
- ✓ POST /api/events/:id/add-seats > rejects seats=0 and leaves the event unchanged
- ✓ POST /api/events/:id/add-seats > rejects seats=-5 and leaves the event unchanged
- ✓ POST /api/events/:id/add-seats > rejects seats=2.5 and leaves the event unchanged
- ✓ POST /api/events/:id/add-seats > rejects seats=10 and leaves the event unchanged
- ✓ POST /api/events/:id/add-seats > rejects seats=null and leaves the event unchanged
- ✓ POST /api/events/:id/add-seats > forbids normal users
- ✓ POST /api/events/:id/add-seats > returns 404 for an unknown event

**`tests/events/updateEvent.test.ts`** (8)

- ✓ PUT /api/events/:id > lets an admin update details partially
- ✓ PUT /api/events/:id > rejects changing the code to one used by another event
- ✓ PUT /api/events/:id > allows re-sending the event’s own code
- ✓ PUT /api/events/:id > recomputes seats available when total seats change
- ✓ PUT /api/events/:id > refuses to lower capacity below tickets already sold
- ✓ PUT /api/events/:id > forbids normal users
- ✓ PUT /api/events/:id > returns 404 for an unknown event
- ✓ PUT /api/events/:id > validates field values

**`tests/admin/manageEvents.test.ts`** (4)

- ✓ admin event management > lists every event including drafts and past ones
- ✓ admin event management > filters by text and status and sorts by bookings
- ✓ admin event management > bulk-unpublishes exactly the selected events
- ✓ admin event management > validates bulk requests and is admin only

**`tests/events/deleteEvent.test.ts`** (5)

- ✓ DELETE /api/events/:id > lets an admin delete an event
- ✓ DELETE /api/events/:id > refuses while customers still hold tickets for the upcoming event
- ✓ DELETE /api/events/:id > deletes events whose bookings are all cancelled or already in the past
- ✓ DELETE /api/events/:id > forbids normal users
- ✓ DELETE /api/events/:id > returns 404 for an unknown event

**`tests/bookings/listMyBookings.test.ts`** (4)

- ✓ GET /api/bookings/me > lists only my bookings, newest first, with event details
- ✓ GET /api/bookings/me > marks which bookings can still be cancelled
- ✓ GET /api/bookings/me > returns an empty list for a new user
- ✓ GET /api/bookings/me > requires authentication

**`tests/recommendations/recommendations.test.ts`** (3)

- ✓ recommendations and trending > recommends upcoming events in categories I save, skipping booked and sold-out ones
- ✓ recommendations and trending > falls back to popular events for new users
- ✓ recommendations and trending > lists trending upcoming events by tickets sold

**`tests/auth/middleware.test.ts`** (7)

- ✓ JWT guard (GET /api/auth/me) > returns 401 without an Authorization header
- ✓ JWT guard (GET /api/auth/me) > returns 401 for a malformed header
- ✓ JWT guard (GET /api/auth/me) > returns 401 for a token signed with another secret
- ✓ JWT guard (GET /api/auth/me) > returns 401 for an expired token
- ✓ JWT guard (GET /api/auth/me) > returns 401 when the user no longer exists
- ✓ JWT guard (GET /api/auth/me) > returns the current user for a valid token
- ✓ JWT guard (GET /api/auth/me) > uses the role stored in the database, not the one in the token

**`tests/admin/exportCsv.test.ts`** (3)

- ✓ GET /api/admin/bookings/export.csv > exports bookings as CSV with a header row
- ✓ GET /api/admin/bookings/export.csv > escapes commas and quotes and neutralises spreadsheet formulas
- ✓ GET /api/admin/bookings/export.csv > can be limited to one event

**`tests/auth/login.test.ts`** (4)

- ✓ POST /api/auth/login > returns a token and the user for correct credentials
- ✓ POST /api/auth/login > rejects a wrong password with INVALID_CREDENTIALS
- ✓ POST /api/auth/login > gives an unknown email the exact same error (no account enumeration)
- ✓ POST /api/auth/login > validates the request body

**`tests/bookings/getBooking.test.ts`** (3)

- ✓ GET /api/bookings/:id > returns the booking to its owner
- ✓ GET /api/bookings/:id > hides other people’s bookings behind a 404
- ✓ GET /api/bookings/:id > lets admins see any booking

**`tests/events/getEvent.test.ts`** (3)

- ✓ GET /api/events/:id > returns event details with personal flags
- ✓ GET /api/events/:id > returns 404 for an unknown id
- ✓ GET /api/events/:id > hides drafts from users but shows them to admins

**`tests/admin/stats.test.ts`** (2)

- ✓ GET /api/admin/stats > summarises revenue, tickets, seats and trends from confirmed bookings only
- ✓ GET /api/admin/stats > is admin only

**`tests/admin/attendees.test.ts`** (2)

- ✓ GET /api/admin/events/:id/attendees > lists bookings for the event with attendee details
- ✓ GET /api/admin/events/:id/attendees > returns 404 for unknown events and 403 for users

**`tests/events/listUpcomingEvents.test.ts`** (3)

- ✓ GET /api/events > lists only upcoming published events, soonest first
- ✓ GET /api/events > flags sold-out events
- ✓ GET /api/events > requires authentication

**`tests/health.test.ts`** (3)

- ✓ app shell > GET /api/health reports ok
- ✓ app shell > unknown API routes return a NOT_FOUND error body
- ✓ app shell > malformed JSON bodies return VALIDATION_ERROR

**`tests/lib/ticketCode.test.ts`** (3)

- ✓ generateTicketCode > formats codes as EVT-YYMMDD-XXXX using the event date (UTC)
- ✓ generateTicketCode > avoids ambiguous characters (0, O, 1, I)
- ✓ generateTicketCode > is deterministic for a given random source

**`tests/lib/money.test.ts`** (2)

- ✓ money helpers > converts decimals to integer cents, rounding to the nearest cent
- ✓ money helpers > converts cents back to decimals

**`tests/lib/clock.test.ts`** (2)

- ✓ clocks > FixedClock can be set and advanced
- ✓ clocks > systemClock returns the current time

## Frontend tests (40)

**`src/lib/ics.test.ts`** (2)

- ✓ calendar export > builds a valid VEVENT with UTC times and CRLF line endings
- ✓ calendar export > escapes special characters

**`src/lib/format.test.ts`** (5)

- ✓ format helpers > formats prices without needless decimals
- ✓ format helpers > shows event dates in the venue time zone (New York), not the viewer’s
- ✓ format helpers > describes time until an event
- ✓ format helpers > describes how long ago something happened
- ✓ format helpers > pluralises and labels categories

**`src/lib/dateRanges.test.ts`** (5)

- ✓ date presets (New York time) > "Tonight" runs from now to the end of the day in New York
- ✓ date presets (New York time) > "This weekend" runs from Friday 5 PM to the end of Sunday
- ✓ date presets (New York time) > starts from now when the weekend is already underway
- ✓ date presets (New York time) > uses whole New York days for custom ranges
- ✓ date presets (New York time) > returns no bounds for "any"

**`src/components/ui/QuantityStepper.test.tsx`** (2)

- ✓ <QuantityStepper> > increments and decrements within bounds
- ✓ <QuantityStepper> > clamps typed values to the allowed range

**`src/components/events/BookButton.test.tsx`** (3)

- ✓ <BookButton> > is enabled for an upcoming event with seats
- ✓ <BookButton> > is disabled and says "Sold out" when no seats are left
- ✓ <BookButton> > is disabled and says "Event started" once the event has begun

**`src/pages/admin/EventForm.test.ts`** (3)

- ✓ admin event form validation > accepts a complete event
- ✓ admin event form validation > flags every required field
- ✓ admin event form validation > rejects bad prices, fractional seats and non-http image URLs

**`src/pages/Register.test.tsx`** (3)

- ✓ registration > validates name, email and password like the API does
- ✓ registration > shows inline errors and does not call the API for invalid input
- ✓ registration > explains when the email is already registered

**`src/components/events/EventCard.test.tsx`** (4)

- ✓ <EventCard> > shows the essentials: name, venue, price and a link to details
- ✓ <EventCard> > shows "Only N left" when seats are genuinely low
- ✓ <EventCard> > shows a sold-out badge
- ✓ <EventCard> > saves the event when the heart is pressed

**`src/pages/calendarGrid.test.ts`** (1)

- ✓ buildMonthGrid > builds 6 Sunday-first weeks for June 2026

**`src/lib/timezone.test.ts`** (3)

- ✓ venue time zone helpers > converts New York wall time to UTC across daylight saving
- ✓ venue time zone helpers > reads the New York calendar day and time of an instant
- ✓ venue time zone helpers > adds days across month ends

**`src/pages/MyBookings.test.tsx`** (4)

- ✓ My bookings page > shows a Cancel button only on bookings that can still be cancelled
- ✓ My bookings page > filters by tab
- ✓ My bookings page > asks for confirmation, then cancels
- ✓ My bookings page > invites people to explore when they have no bookings

**`src/lib/eventState.test.ts`** (5)

- ✓ bookingState > is bookable when seats remain and the event is upcoming
- ✓ bookingState > is not bookable when sold out
- ✓ bookingState > is not bookable once the event has started
- ✓ bookingState > shows honest urgency only when stock is genuinely low
- ✓ bookingState > caps tickets per booking at 10 or the seats left
