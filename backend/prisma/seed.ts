/**
 * Demo data for Eventora. Safe to re-run: it clears every table first.
 *
 * Accounts (also listed in the README):
 *   admin@eventora.dev / Admin@12345  (ADMIN)
 *   alex@eventora.dev  / Alex@12345   (attendee with bookings, saved events and reviews)
 *   maya@eventora.dev  / Maya@12345   (attendee on a waitlist)
 *
 * All dates are relative to "now" so the demo always has upcoming and past events.
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { generateTicketCode } from '../src/lib/ticketCode.js';

const db = new PrismaClient();
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const now = new Date();

/** A date `days` from today at a given local-ish evening hour (UTC based for determinism). */
function at(days: number, hourUtc: number, minute = 0): Date {
  const d = new Date(now.getTime() + days * DAY);
  d.setUTCHours(hourUtc, minute, 0, 0);
  return d;
}

// Deterministic pseudo-random numbers so every seed run looks the same.
let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

type SeedEvent = {
  code: string;
  name: string;
  description: string;
  venue: string;
  city: string;
  category: string;
  startsAt: Date;
  price: number;
  seats: number;
  status?: string;
};

const EVENTS: SeedEvent[] = [
  { code: 'AFTG-ROOF', name: 'Afterglow: Rooftop Sessions', description: 'An open-air evening of house, disco, and skyline views. Catch a sunset set from local selectors before the rooftop turns into a dance floor. Doors open at 7 PM; the first set begins at 8 PM. 21+.', venue: 'Elsewhere Rooftop', city: 'Brooklyn', category: 'concert', startsAt: at(5, 23), price: 42, seats: 300 },
  { code: 'BKLYN-NIGHT', name: 'Brooklyn Night Market', description: 'Forty food stalls, natural wine, vinyl DJs and a late-night dumpling showdown under the string lights.', venue: 'Industry City', city: 'Brooklyn', category: 'food', startsAt: at(9, 21), price: 18, seats: 120 },
  { code: 'CHROMA-FLD', name: 'Chromatic Fields', description: 'An immersive light and sound installation: walk through rooms of colour that react to movement and music.', venue: 'Lightbox Gallery', city: 'Manhattan', category: 'arts', startsAt: at(12, 22, 30), price: 28, seats: 180 },
  { code: 'FUTURE-LOCAL', name: 'The Future Is Local', description: 'A spring edition of talks and workshops on neighbourhood economies, civic tech and community-owned spaces.', venue: 'The Greene Space', city: 'Manhattan', category: 'conference', startsAt: at(18, 22), price: 24, seats: 220 },
  { code: 'LAUGH-LATE', name: 'Laugh Track: Late Show', description: 'Five rising comics, one tight hour, zero filler. A late-night stand-up showcase with a surprise headliner.', venue: 'Comedy Cellar Annex', city: 'Manhattan', category: 'comedy', startsAt: at(2, 1, 30), price: 22, seats: 90 },
  { code: 'HARBOR-JAZZ', name: 'Harbor Lights Jazz Cruise', description: 'A two-hour sunset cruise around the harbour with a live quintet and a cocktail bar on deck.', venue: 'Pier 15', city: 'Manhattan', category: 'concert', startsAt: at(7, 22, 30), price: 65, seats: 80 },
  { code: 'KNICKS-WATCH', name: 'Courtside Watch Party', description: 'Big screens, stadium snacks and a packed room of fans for the season’s biggest rivalry game.', venue: 'Brooklyn Bowl', city: 'Brooklyn', category: 'sports', startsAt: at(4, 0), price: 15, seats: 250 },
  { code: 'HAMLET-PARK', name: 'Hamlet in the Park', description: 'A stripped-back, open-air staging of Shakespeare’s tragedy as the sun goes down. Bring a blanket.', venue: 'Prospect Park Bandshell', city: 'Brooklyn', category: 'theatre', startsAt: at(15, 23), price: 30, seats: 400 },
  { code: 'SYNTH-WAVE', name: 'Synthwave After Dark', description: 'Analog synths, neon visuals and a modular jam that runs until 2 AM.', venue: 'Knockdown Center', city: 'Queens', category: 'concert', startsAt: at(21, 2), price: 35, seats: 500 },
  { code: 'DESIGN-SUMMIT', name: 'Interface Summit NYC', description: 'A one-day conference on product design, prototyping and design systems, with hands-on afternoon labs.', venue: 'Javits Center Hall B', city: 'Manhattan', category: 'conference', startsAt: at(25, 13), price: 149, seats: 600 },
  { code: 'RUN-BRIDGE', name: 'Bridge to Bridge 10K', description: 'A sunrise 10K from the Brooklyn Bridge to the Williamsburg Bridge. Medal, coffee and bagels at the finish.', venue: 'Brooklyn Bridge Park', city: 'Brooklyn', category: 'sports', startsAt: at(30, 11), price: 40, seats: 1000 },
  { code: 'TACO-FEST', name: 'Queens Taco Festival', description: 'Twenty taquerias go head to head. Vote for your favourite al pastor and stay for the mariachi finale.', venue: 'Flushing Meadows', city: 'Queens', category: 'festival', startsAt: at(35, 17), price: 12, seats: 800 },
  { code: 'POETRY-SLAM', name: 'Midnight Poetry Slam', description: 'Open mic sign-ups at 10, slam starts at 11. Judges chosen from the audience.', venue: 'Nuyorican Poets Cafe', city: 'Manhattan', category: 'arts', startsAt: at(10, 3), price: 10, seats: 60 },
  { code: 'DRAFT-GALA', name: 'Winter Gala (draft)', description: 'Black-tie fundraiser — details still being finalised.', venue: 'The Plaza', city: 'Manhattan', category: 'other', startsAt: at(45, 0), price: 250, seats: 200, status: 'DRAFT' },
  // Past events — used for reviews and past tickets.
  { code: 'PREVIEW-NIGHT', name: 'Chromatic Fields: Preview Night', description: 'Members-only preview of the installation with the artists in conversation.', venue: 'Lightbox Gallery', city: 'Manhattan', category: 'arts', startsAt: at(-12, 22, 30), price: 28, seats: 120 },
  { code: 'SPRING-LOCAL', name: 'The Future Is Local: Spring Edition', description: 'Talks and workshops on community-owned spaces.', venue: 'The Greene Space', city: 'Manhattan', category: 'conference', startsAt: at(-6, 22), price: 24, seats: 150 },
  { code: 'DISCO-BRUNCH', name: 'Disco Brunch Club', description: 'Bottomless mimosas and a four-hour disco set.', venue: 'Le Bain', city: 'Manhattan', category: 'food', startsAt: at(-3, 16), price: 55, seats: 140 },
];

async function main() {
  console.log('Seeding Eventora demo data…');
  await db.$transaction([
    db.notification.deleteMany(),
    db.review.deleteMany(),
    db.waitlistEntry.deleteMany(),
    db.savedEvent.deleteMany(),
    db.booking.deleteMany(),
    db.event.deleteMany(),
    db.user.deleteMany(),
  ]);

  const hash = (pw: string) => bcrypt.hashSync(pw, 10);
  await db.user.create({ data: { name: 'Eventora Admin', email: 'admin@eventora.dev', passwordHash: hash('Admin@12345'), role: 'ADMIN' } });
  const alex = await db.user.create({ data: { name: 'Alex Morgan', email: 'alex@eventora.dev', passwordHash: hash('Alex@12345') } });
  const maya = await db.user.create({ data: { name: 'Maya Chen', email: 'maya@eventora.dev', passwordHash: hash('Maya@12345') } });
  const crowdNames = ['Jordan Lee', 'Priya Shah', 'Sam Rivera', 'Noah Kim', 'Ava Patel', 'Leo Garcia', 'Zoe Brooks', 'Omar Haddad', 'Isla Novak', 'Ethan Wu', 'Mia Rossi', 'Kai Okafor'];
  const crowdHash = hash('Crowd@12345');
  const crowd = [];
  for (const [i, name] of crowdNames.entries()) {
    crowd.push(await db.user.create({ data: { name, email: `guest${i + 1}@eventora.dev`, passwordHash: crowdHash } }));
  }

  const events = new Map<string, Awaited<ReturnType<typeof db.event.create>>>();
  for (const e of EVENTS) {
    const created = await db.event.create({
      data: {
        code: e.code,
        name: e.name,
        description: e.description,
        venue: e.venue,
        city: e.city,
        category: e.category,
        startsAt: e.startsAt,
        priceCents: Math.round(e.price * 100),
        totalSeats: e.seats,
        seatsAvailable: e.seats,
        status: e.status ?? 'PUBLISHED',
        createdAt: new Date(now.getTime() - 40 * DAY),
      },
    });
    events.set(e.code, created);
  }
  const ev = (code: string) => events.get(code)!;

  /** Creates a booking and keeps seat counts consistent. */
  async function book(userId: string, code: string, tickets: number, daysAgo: number, extra: { status?: string; checkedIn?: boolean } = {}) {
    const event = ev(code);
    const status = extra.status ?? 'CONFIRMED';
    const createdAt = new Date(Math.min(now.getTime(), event.startsAt.getTime()) - daysAgo * DAY - rand() * 6 * HOUR);
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const booking = await db.booking.create({
          data: {
            ticketCode: generateTicketCode(event.startsAt, rand),
            userId,
            eventId: event.id,
            tickets,
            unitPriceCents: event.priceCents,
            totalPriceCents: event.priceCents * tickets,
            status,
            createdAt,
            cancelledAt: status === 'CANCELLED' ? new Date(createdAt.getTime() + DAY) : null,
            checkedInAt: extra.checkedIn ? event.startsAt : null,
          },
        });
        if (status === 'CONFIRMED') {
          await db.event.update({ where: { id: event.id }, data: { seatsAvailable: { decrement: tickets } } });
        }
        return booking;
      } catch {
        // ticket code collision — retry with a new code
      }
    }
    throw new Error('Could not generate a unique ticket code');
  }

  // Alex: upcoming tickets, a cancellation, and past events attended.
  const alexAfterglow = await book(alex.id, 'AFTG-ROOF', 2, 3);
  await book(alex.id, 'LAUGH-LATE', 1, 1);
  await book(alex.id, 'FUTURE-LOCAL', 2, 8, { status: 'CANCELLED' });
  await book(alex.id, 'PREVIEW-NIGHT', 1, 4, { checkedIn: true });
  await book(alex.id, 'SPRING-LOCAL', 2, 5, { checkedIn: true });
  await book(maya.id, 'PREVIEW-NIGHT', 2, 6, { checkedIn: true });
  await book(maya.id, 'DISCO-BRUNCH', 2, 2, { checkedIn: true });

  // Crowd bookings spread over the last 30 days so analytics have some shape.
  const popular: Array<[string, number]> = [
    ['AFTG-ROOF', 24], ['BKLYN-NIGHT', 0], ['CHROMA-FLD', 14], ['FUTURE-LOCAL', 8], ['LAUGH-LATE', 18],
    ['HARBOR-JAZZ', 12], ['KNICKS-WATCH', 16], ['HAMLET-PARK', 10], ['SYNTH-WAVE', 9], ['DESIGN-SUMMIT', 7],
    ['RUN-BRIDGE', 6], ['TACO-FEST', 6], ['POETRY-SLAM', 8], ['PREVIEW-NIGHT', 10], ['SPRING-LOCAL', 9], ['DISCO-BRUNCH', 11],
  ];
  for (const [code, count] of popular) {
    for (let i = 0; i < count; i++) {
      const event = ev(code);
      const fresh = await db.event.findUniqueOrThrow({ where: { id: event.id } });
      const tickets = Math.min(1 + Math.floor(rand() * 4), fresh.seatsAvailable);
      if (tickets < 1) break;
      const daysAgo = Math.floor(rand() * 28);
      const user = crowd[Math.floor(rand() * crowd.length)];
      await book(user.id, code, tickets, daysAgo, { status: rand() < 0.08 ? 'CANCELLED' : 'CONFIRMED', checkedIn: fresh.startsAt < now });
    }
  }

  // Fill the rooftop party with many small group bookings spread over the month, leaving 6 seats.
  let remaining = (await db.event.findUniqueOrThrow({ where: { id: ev('AFTG-ROOF').id } })).seatsAvailable;
  while (remaining > 6) {
    const tickets = Math.min(1 + Math.floor(rand() * 4), remaining - 6);
    await book(crowd[Math.floor(rand() * crowd.length)].id, 'AFTG-ROOF', tickets, Math.floor(rand() * 28));
    remaining -= tickets;
  }
  let market = (await db.event.findUniqueOrThrow({ where: { id: ev('BKLYN-NIGHT').id } })).seatsAvailable;
  while (market > 0) {
    const tickets = Math.min(1 + Math.floor(rand() * 4), market);
    await book(crowd[Math.floor(rand() * crowd.length)].id, 'BKLYN-NIGHT', tickets, Math.floor(rand() * 28));
    market -= tickets;
  }

  // Saved events, waitlist, reviews.
  await db.savedEvent.createMany({
    data: [
      { userId: alex.id, eventId: ev('AFTG-ROOF').id },
      { userId: alex.id, eventId: ev('CHROMA-FLD').id },
      { userId: alex.id, eventId: ev('SYNTH-WAVE').id },
      { userId: maya.id, eventId: ev('BKLYN-NIGHT').id },
    ],
  });
  await db.waitlistEntry.create({ data: { userId: maya.id, eventId: ev('BKLYN-NIGHT').id } });

  const reviews: Array<[string, string, number, string]> = [
    [maya.id, 'PREVIEW-NIGHT', 5, 'The light rooms were unreal — felt like walking through a song.'],
    [maya.id, 'DISCO-BRUNCH', 4, 'Great DJ, the mimosas kept coming. Slightly cramped near the bar.'],
    [alex.id, 'SPRING-LOCAL', 4, 'Practical talks and a genuinely friendly crowd.'],
  ];
  for (const [userId, code, rating, comment] of reviews) {
    await db.review.create({ data: { userId, eventId: ev(code).id, rating, comment, createdAt: new Date(ev(code).startsAt.getTime() + DAY) } });
  }
  const pastAttendees = await db.booking.findMany({
    where: { eventId: { in: [ev('PREVIEW-NIGHT').id, ev('DISCO-BRUNCH').id, ev('SPRING-LOCAL').id] }, status: 'CONFIRMED', userId: { notIn: [alex.id, maya.id] } },
    distinct: ['userId', 'eventId'],
  });
  const lines = ['Loved it, would go again.', 'Well organised and on time.', 'Good vibes, a bit pricey.', 'Best night out this month!', 'Sound could have been louder.'];
  for (const b of pastAttendees.slice(0, 14)) {
    await db.review
      .create({ data: { userId: b.userId, eventId: b.eventId, rating: 3 + Math.floor(rand() * 3), comment: lines[Math.floor(rand() * lines.length)], createdAt: new Date(now.getTime() - rand() * 3 * DAY) } })
      .catch(() => undefined); // same user may have booked twice
  }

  // A few notifications so the notification center isn't empty on first login.
  await db.notification.createMany({
    data: [
      { userId: alex.id, type: 'BOOKING_CONFIRMED', title: 'Booking confirmed', body: `Your 2 tickets for Afterglow: Rooftop Sessions are ready. Booking ID ${alexAfterglow.ticketCode}.`, link: `/tickets/${alexAfterglow.id}`, createdAt: alexAfterglow.createdAt },
      { userId: alex.id, type: 'BOOKING_CANCELLED', title: 'Booking cancelled', body: 'Your booking for The Future Is Local was cancelled and its 2 tickets were released.', link: '/bookings', createdAt: new Date(now.getTime() - 2 * DAY), readAt: new Date(now.getTime() - DAY) },
      { userId: maya.id, type: 'EVENT_UPDATED', title: 'Event information updated', body: 'Doors for Afterglow now open at 7:00 PM.', link: `/events/${ev('AFTG-ROOF').id}`, createdAt: new Date(now.getTime() - 3 * DAY) },
    ],
  });

  const [users, eventCount, bookingCount] = await Promise.all([db.user.count(), db.event.count(), db.booking.count()]);
  console.log(`Done: ${users} users, ${eventCount} events, ${bookingCount} bookings.`);
  console.log('Log in as admin@eventora.dev / Admin@12345 or alex@eventora.dev / Alex@12345');
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
