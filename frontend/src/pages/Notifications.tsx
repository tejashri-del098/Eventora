import { Bell, BellRing, CalendarClock, CheckCircle2, Info, XCircle } from 'lucide-react';
import { Link } from 'react-router';
import { Page, PageHeader } from '../components/layout/AppLayout';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { useMarkRead, useNotifications } from '../hooks/notifications';
import { timeAgo } from '../lib/format';
import type { NotificationItem } from '../lib/types';

const ICONS: Record<NotificationItem['type'], { icon: typeof Bell; className: string }> = {
  BOOKING_CONFIRMED: { icon: CheckCircle2, className: 'bg-success-soft text-success' },
  BOOKING_CANCELLED: { icon: XCircle, className: 'bg-danger-soft text-danger' },
  EVENT_REMINDER: { icon: CalendarClock, className: 'bg-brand-soft text-brand-ink' },
  WAITLIST_SEATS: { icon: BellRing, className: 'bg-warn-soft text-warn' },
  EVENT_UPDATED: { icon: Info, className: 'bg-surface-2 text-ink' },
};

export function Notifications() {
  const { data, isLoading } = useNotifications();
  const markRead = useMarkRead();

  return (
    <Page className="max-w-3xl">
      <PageHeader
        eyebrow="Your account"
        title="Notifications"
        subtitle="Booking updates, reminders, and event changes in one place."
        actions={
          data && data.unreadCount > 0 ? (
            <Button variant="secondary" onClick={() => markRead.mutate('all')} loading={markRead.isPending && markRead.variables === 'all'}>
              Mark all as read
            </Button>
          ) : undefined
        }
      />
      {data && data.unreadCount > 0 && <Badge tone="brand" className="mb-4">{data.unreadCount} unread</Badge>}
      {isLoading ? (
        <div className="space-y-2">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
      ) : !data?.items.length ? (
        <EmptyState icon={<Bell className="size-5" />} title="You’re all caught up" body="New booking updates and reminders will appear here." />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {data.items.map((n) => {
            const { icon: Icon, className } = ICONS[n.type] ?? ICONS.EVENT_UPDATED;
            const body = (
              <div className="flex gap-3.5 p-4 sm:p-5">
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${className}`}>
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`font-bold ${n.read ? 'text-muted' : ''}`}>{n.title}</p>
                    {!n.read && <Badge tone="brand">New</Badge>}
                  </div>
                  <p className="mt-0.5 text-[15px] text-muted">{n.body}</p>
                  <p className="mt-1 text-xs text-muted">{timeAgo(n.createdAt)}</p>
                </div>
              </div>
            );
            const onOpen = () => !n.read && markRead.mutate(n.id);
            return (
              <li key={n.id} className={n.read ? '' : 'bg-brand-soft/40'}>
                {n.link ? (
                  <Link to={n.link} onClick={onOpen} className="block hover:bg-surface-2">
                    {body}
                  </Link>
                ) : (
                  <button onClick={onOpen} className="block w-full text-left hover:bg-surface-2">
                    {body}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Page>
  );
}
