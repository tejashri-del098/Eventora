import type { AppContext } from '../../context.js';
import { ConflictError } from '../../lib/errors.js';
import { toCents } from '../../lib/money.js';
import { toEventDto, type EventDto } from './mapper.js';
import type { CreateEventInput } from './schemas.js';

export function duplicateCodeError(code: string) {
  return new ConflictError('DUPLICATE_EVENT_CODE', `An event with code "${code}" already exists. Event codes must be unique.`);
}

/** Admin: creates an event. Event codes are stored uppercase so uniqueness is case-insensitive. */
export async function createEvent(ctx: AppContext, input: CreateEventInput): Promise<EventDto> {
  const clash = await ctx.db.event.findUnique({ where: { code: input.code } });
  if (clash) throw duplicateCodeError(input.code);

  const event = await ctx.db.event.create({
    data: {
      code: input.code,
      name: input.name,
      description: input.description,
      venue: input.venue,
      city: input.city,
      category: input.category,
      startsAt: input.startsAt,
      priceCents: toCents(input.price),
      totalSeats: input.seats,
      seatsAvailable: input.seats,
      imageUrl: input.imageUrl ?? null,
      status: input.status,
    },
  });
  return toEventDto(event, ctx.clock.now());
}
