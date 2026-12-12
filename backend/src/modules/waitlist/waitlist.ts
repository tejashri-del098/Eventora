import { Prisma } from '@prisma/client';
import type { AppContext } from '../../context.js';
import { BusinessRuleError, ConflictError, NotFoundError } from '../../lib/errors.js';
import { findEventOrThrow } from '../events/findEvent.js';
import { toEventDtos, type EventDto } from '../events/mapper.js';

/** Joins the waitlist of a sold-out event and returns the user's place in line. */
export async function joinWaitlist(ctx: AppContext, userId: string, eventId: string): Promise<{ position: number }> {
  const event = await findEventOrThrow(ctx, eventId);
  if (event.seatsAvailable > 0) {
    throw new BusinessRuleError('NOT_SOLD_OUT', 'Seats are still available — you can book this event right now.');
  }
  try {
    const entry = await ctx.db.waitlistEntry.create({ data: { userId, eventId, createdAt: ctx.clock.now() } });
    const position = await ctx.db.waitlistEntry.count({ where: { eventId, createdAt: { lte: entry.createdAt } } });
    return { position };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new ConflictError('ALREADY_ON_WAITLIST', 'You are already on the waitlist for this event.');
    }
    throw err;
  }
}

export async function leaveWaitlist(ctx: AppContext, userId: string, eventId: string): Promise<void> {
  const result = await ctx.db.waitlistEntry.deleteMany({ where: { userId, eventId } });
  if (result.count === 0) throw new NotFoundError('You are not on the waitlist for this event.');
}

export async function listMyWaitlist(ctx: AppContext, userId: string): Promise<EventDto[]> {
  const entries = await ctx.db.waitlistEntry.findMany({ where: { userId }, include: { event: true }, orderBy: { createdAt: 'asc' } });
  return toEventDtos(ctx.db, entries.map((e) => e.event), ctx.clock.now());
}

/**
 * Seats came back on a sold-out event: alert everyone waiting who hasn't been
 * alerted yet (in queue order). Nobody is booked automatically, so nobody is
 * charged for something they didn't confirm.
 */
export async function notifyWaitlist(ctx: AppContext, eventId: string): Promise<number> {
  const event = await ctx.db.event.findUnique({ where: { id: eventId } });
  if (!event || event.seatsAvailable <= 0) return 0;

  const waiting = await ctx.db.waitlistEntry.findMany({
    where: { eventId, notifiedAt: null },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  });
  if (waiting.length === 0) return 0;

  const now = ctx.clock.now();
  await ctx.db.$transaction([
    ctx.db.notification.createMany({
      data: waiting.map((w) => ({
        userId: w.userId,
        type: 'WAITLIST_SEATS',
        title: 'Seats available',
        body: `Good news — seats just opened up for ${event.name}. Book before they go.`,
        link: `/events/${event.id}`,
        createdAt: now,
      })),
    }),
    ctx.db.waitlistEntry.updateMany({ where: { id: { in: waiting.map((w) => w.id) } }, data: { notifiedAt: now } }),
  ]);
  return waiting.length;
}
