import type { AppContext } from '../../context.js';
import { shortDate } from './notify.js';

const REMINDER_WINDOW_MS = 48 * 60 * 60 * 1000;
const PAGE_SIZE = 50;

export type NotificationDto = {
  id: string;
  type: string;
  title: string;
  body: string;
  link: string | null;
  read: boolean;
  createdAt: string;
};

/**
 * Creates "starting soon" reminders lazily: every confirmed booking whose event
 * starts within 48 hours gets exactly one reminder (guarded by a unique dedupe key).
 */
async function createDueReminders(ctx: AppContext, userId: string): Promise<void> {
  const now = ctx.clock.now();
  const due = await ctx.db.booking.findMany({
    where: {
      userId,
      status: 'CONFIRMED',
      event: { startsAt: { gt: now, lte: new Date(now.getTime() + REMINDER_WINDOW_MS) } },
    },
    include: { event: true },
  });
  if (due.length === 0) return;

  const keys = due.map((b) => `reminder:${b.id}`);
  const existing = await ctx.db.notification.findMany({ where: { dedupeKey: { in: keys } }, select: { dedupeKey: true } });
  const sent = new Set(existing.map((n) => n.dedupeKey));

  for (const booking of due) {
    const key = `reminder:${booking.id}`;
    if (sent.has(key)) continue;
    await ctx.db.notification.create({
      data: {
        userId,
        type: 'EVENT_REMINDER',
        title: 'Event reminder',
        body: `${booking.event.name} starts ${shortDate(booking.event.startsAt)}. Your ticket is in your wallet.`,
        link: `/tickets/${booking.id}`,
        dedupeKey: key,
        createdAt: now,
      },
    });
  }
}

/** Latest notifications (newest first) plus the unread count. */
export async function listNotifications(ctx: AppContext, userId: string) {
  await createDueReminders(ctx, userId);
  const [items, unreadCount] = await Promise.all([
    ctx.db.notification.findMany({ where: { userId }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: PAGE_SIZE }),
    ctx.db.notification.count({ where: { userId, readAt: null } }),
  ]);
  return {
    unreadCount,
    items: items.map(
      (n): NotificationDto => ({
        id: n.id,
        type: n.type,
        title: n.title,
        body: n.body,
        link: n.link,
        read: n.readAt !== null,
        createdAt: n.createdAt.toISOString(),
      }),
    ),
  };
}
