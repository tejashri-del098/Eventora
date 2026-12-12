import type { AppContext } from '../../context.js';
import { NotFoundError } from '../../lib/errors.js';

/** Marks one of the user's notifications as read. */
export async function markRead(ctx: AppContext, userId: string, notificationId: string): Promise<void> {
  const result = await ctx.db.notification.updateMany({
    where: { id: notificationId, userId },
    data: { readAt: ctx.clock.now() },
  });
  if (result.count === 0) throw new NotFoundError('Notification not found.');
}

/** Marks all of the user's unread notifications as read. */
export async function markAllRead(ctx: AppContext, userId: string): Promise<number> {
  const result = await ctx.db.notification.updateMany({ where: { userId, readAt: null }, data: { readAt: ctx.clock.now() } });
  return result.count;
}
