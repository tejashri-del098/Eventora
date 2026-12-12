import type { AppContext } from '../../context.js';

export type NotificationType =
  | 'BOOKING_CONFIRMED'
  | 'BOOKING_CANCELLED'
  | 'EVENT_REMINDER'
  | 'WAITLIST_SEATS'
  | 'EVENT_UPDATED';

export type NotificationPayload = {
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
  /** Optional unique key that prevents the same notification being created twice. */
  dedupeKey?: string;
};

/** Stores an in-app notification for one user. */
export async function notify(ctx: AppContext, userId: string, payload: NotificationPayload): Promise<void> {
  await ctx.db.notification.create({
    data: { userId, ...payload, link: payload.link ?? null, dedupeKey: payload.dedupeKey ?? null, createdAt: ctx.clock.now() },
  });
}

/** Sends the same notification to many users (duplicates in `userIds` are ignored). */
export async function notifyMany(ctx: AppContext, userIds: string[], payload: Omit<NotificationPayload, 'dedupeKey'>): Promise<void> {
  const unique = [...new Set(userIds)];
  if (unique.length === 0) return;
  const createdAt = ctx.clock.now();
  await ctx.db.notification.createMany({
    data: unique.map((userId) => ({ userId, ...payload, link: payload.link ?? null, createdAt })),
  });
}

/** Venue time zone: every Eventora venue is in New York. */
export const EVENT_TZ = 'America/New_York';

/** "Sat, Jun 13, 7:00 PM EDT" — a compact, unambiguous date for notification text. */
export function shortDate(date: Date): string {
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: EVENT_TZ,
    timeZoneName: 'short',
  });
}
