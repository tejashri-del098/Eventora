import type { Event } from '@prisma/client';
import type { AppContext } from '../../context.js';
import { NotFoundError } from '../../lib/errors.js';

/** Loads an event or throws a 404. */
export async function findEventOrThrow(ctx: AppContext, id: string): Promise<Event> {
  const event = await ctx.db.event.findUnique({ where: { id } });
  if (!event) throw new NotFoundError('Event not found.');
  return event;
}
