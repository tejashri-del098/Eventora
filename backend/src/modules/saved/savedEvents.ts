import { Prisma } from '@prisma/client';
import type { AppContext } from '../../context.js';
import { ConflictError, NotFoundError } from '../../lib/errors.js';
import { findEventOrThrow } from '../events/findEvent.js';
import { toEventDtos, type EventDto } from '../events/mapper.js';

/** Adds an event to the user's saved list (wishlist). */
export async function saveEvent(ctx: AppContext, userId: string, eventId: string): Promise<void> {
  await findEventOrThrow(ctx, eventId);
  try {
    await ctx.db.savedEvent.create({ data: { userId, eventId, createdAt: ctx.clock.now() } });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new ConflictError('ALREADY_SAVED', 'This event is already in your saved list.');
    }
    throw err;
  }
}

/** Removes an event from the user's saved list. */
export async function unsaveEvent(ctx: AppContext, userId: string, eventId: string): Promise<void> {
  const result = await ctx.db.savedEvent.deleteMany({ where: { userId, eventId } });
  if (result.count === 0) throw new NotFoundError('This event is not in your saved list.');
}

/** The user's saved events, most recently saved first (past events included). */
export async function listSaved(ctx: AppContext, userId: string): Promise<EventDto[]> {
  const saved = await ctx.db.savedEvent.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { createdAt: 'desc' },
  });
  return toEventDtos(ctx.db, saved.map((s) => s.event), ctx.clock.now());
}
