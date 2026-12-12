import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Event, User } from '@prisma/client';
import { testDb } from './testDb.js';
import { TEST_NOW } from './testApp.js';

let counter = 0;
const next = () => ++counter;

const DAY = 24 * 60 * 60 * 1000;
export const daysFromNow = (days: number, from: Date = TEST_NOW) => new Date(from.getTime() + days * DAY);

// Hash once: bcrypt is deliberately slow.
const PASSWORD = 'Password123';
const PASSWORD_HASH = bcrypt.hashSync(PASSWORD, 4);
export const DEFAULT_PASSWORD = PASSWORD;

export async function makeUser(overrides: Partial<User> = {}): Promise<User> {
  const n = next();
  return testDb.user.create({
    data: {
      name: `User ${n}`,
      email: `user${n}@example.com`,
      passwordHash: PASSWORD_HASH,
      role: 'USER',
      ...overrides,
    },
  });
}

export function makeAdmin(overrides: Partial<User> = {}): Promise<User> {
  return makeUser({ role: 'ADMIN', name: 'Admin', ...overrides });
}

export async function makeEvent(overrides: Partial<Event> = {}): Promise<Event> {
  const n = next();
  const totalSeats = overrides.totalSeats ?? overrides.seatsAvailable ?? 100;
  return testDb.event.create({
    data: {
      code: `EVT-${n}`,
      name: `Event ${n}`,
      description: 'A great night out.',
      venue: 'Elsewhere Rooftop',
      city: 'Brooklyn',
      category: 'concert',
      startsAt: daysFromNow(10),
      priceCents: 4200,
      totalSeats,
      seatsAvailable: totalSeats,
      status: 'PUBLISHED',
      ...overrides,
    },
  });
}

export async function makeBooking(
  user: User,
  event: Event,
  overrides: { tickets?: number; status?: string; createdAt?: Date; checkedInAt?: Date | null; adjustSeats?: boolean } = {},
) {
  const tickets = overrides.tickets ?? 1;
  const status = overrides.status ?? 'CONFIRMED';
  if (status === 'CONFIRMED' && overrides.adjustSeats !== false) {
    await testDb.event.update({ where: { id: event.id }, data: { seatsAvailable: { decrement: tickets } } });
  }
  const n = next();
  return testDb.booking.create({
    data: {
      ticketCode: `EVT-260101-T${String(n).padStart(3, '0')}`,
      userId: user.id,
      eventId: event.id,
      tickets,
      unitPriceCents: event.priceCents,
      totalPriceCents: event.priceCents * tickets,
      status,
      cancelledAt: status === 'CANCELLED' ? TEST_NOW : null,
      checkedInAt: overrides.checkedInAt ?? null,
      ...(overrides.createdAt ? { createdAt: overrides.createdAt } : {}),
    },
  });
}

/** Authorization header for a user, signed with the test secret. */
export function authHeader(user: Pick<User, 'id' | 'role'>): { Authorization: string } {
  const token = jwt.sign({ role: user.role }, process.env.JWT_SECRET ?? 'test-secret', {
    subject: user.id,
    expiresIn: '1h',
  });
  return { Authorization: `Bearer ${token}` };
}
