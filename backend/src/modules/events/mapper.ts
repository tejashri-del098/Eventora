import type { Event, PrismaClient } from '@prisma/client';
import { fromCents } from '../../lib/money.js';

export type ReviewStats = { averageRating: number | null; reviewCount: number };

export type EventDto = {
  id: string;
  code: string;
  name: string;
  description: string;
  venue: string;
  city: string;
  category: string;
  startsAt: string;
  price: number;
  totalSeats: number;
  seatsAvailable: number;
  ticketsSold: number;
  imageUrl: string | null;
  status: string;
  isSoldOut: boolean;
  hasStarted: boolean;
  averageRating: number | null;
  reviewCount: number;
};

const NO_REVIEWS: ReviewStats = { averageRating: null, reviewCount: 0 };

/** An event has started once its start time is reached. */
export function hasStarted(event: Pick<Event, 'startsAt'>, now: Date): boolean {
  return event.startsAt.getTime() <= now.getTime();
}

export function ticketsSold(event: Pick<Event, 'totalSeats' | 'seatsAvailable'>): number {
  return event.totalSeats - event.seatsAvailable;
}

export function toEventDto(event: Event, now: Date, stats: ReviewStats = NO_REVIEWS): EventDto {
  return {
    id: event.id,
    code: event.code,
    name: event.name,
    description: event.description,
    venue: event.venue,
    city: event.city,
    category: event.category,
    startsAt: event.startsAt.toISOString(),
    price: fromCents(event.priceCents),
    totalSeats: event.totalSeats,
    seatsAvailable: event.seatsAvailable,
    ticketsSold: ticketsSold(event),
    imageUrl: event.imageUrl,
    status: event.status,
    isSoldOut: event.seatsAvailable <= 0,
    hasStarted: hasStarted(event, now),
    averageRating: stats.averageRating,
    reviewCount: stats.reviewCount,
  };
}

/** Loads average rating + count for many events in a single query. */
export async function loadReviewStats(db: PrismaClient, eventIds: string[]): Promise<Map<string, ReviewStats>> {
  const map = new Map<string, ReviewStats>();
  if (eventIds.length === 0) return map;
  const rows = await db.review.groupBy({
    by: ['eventId'],
    where: { eventId: { in: eventIds } },
    _avg: { rating: true },
    _count: { _all: true },
  });
  for (const row of rows) {
    map.set(row.eventId, {
      averageRating: row._avg.rating === null ? null : Math.round(row._avg.rating * 10) / 10,
      reviewCount: row._count._all,
    });
  }
  return map;
}

/** Maps a list of events to DTOs including their review stats. */
export async function toEventDtos(db: PrismaClient, events: Event[], now: Date): Promise<EventDto[]> {
  const stats = await loadReviewStats(db, events.map((e) => e.id));
  return events.map((e) => toEventDto(e, now, stats.get(e.id)));
}
