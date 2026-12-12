import { Download, Search } from 'lucide-react';
import { useState } from 'react';
import { AdminHeader } from '../../components/layout/AdminLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';
import { useAttendees } from '../../hooks/admin';
import { downloadFile } from '../../lib/api';
import { formatEventDate, formatTime } from '../../lib/format';
import { EventPicker, useSelectedEvent } from './EventPicker';

export function Attendees() {
  const { events, event, select } = useSelectedEvent();
  const { data: attendees, isLoading } = useAttendees(event?.id);
  const [q, setQ] = useState('');
  const toast = useToast();
  const list = (attendees ?? []).filter((a) => `${a.name} ${a.email} ${a.ticketCode}`.toLowerCase().includes(q.toLowerCase()));
  const confirmed = (attendees ?? []).filter((a) => a.status === 'CONFIRMED');
  const checkedIn = confirmed.filter((a) => a.checkedInAt).reduce((s, a) => s + a.tickets, 0);

  return (
    <>
      <AdminHeader
        crumb="Attendees"
        title="Attendees"
        subtitle="Everyone holding tickets for an event, and who has arrived."
        actions={
          event && (
            <Button variant="secondary" onClick={() => downloadFile('/admin/bookings/export.csv', { eventId: event.id }, `${event.code}-attendees.csv`).catch((e: Error) => toast.error(e.message))}>
              <Download className="size-4" /> Export CSV
            </Button>
          )
        }
      />
      <Card className="flex flex-wrap items-end gap-4 p-5">
        <div className="min-w-64 flex-1">
          <EventPicker events={events} value={event?.id} onChange={select} />
        </div>
        <p className="text-sm text-muted">
          <span className="text-2xl font-extrabold text-ink">{checkedIn}</span> / {confirmed.reduce((s, a) => s + a.tickets, 0)} tickets checked in
        </p>
      </Card>

      <label className="relative mt-4 block max-w-md">
        <span className="sr-only">Search attendees</span>
        <Search className="pointer-events-none absolute left-3 top-3 size-5 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or ticket code" className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-3 outline-none focus:border-brand" />
      </label>

      <div className="mt-4">
        {isLoading ? (
          <Skeleton className="h-72 rounded-2xl" />
        ) : list.length === 0 ? (
          <EmptyState title="No attendees yet" body={event ? `Nobody has booked ${event.name} yet.` : 'Choose an event.'} />
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-line text-xs font-bold uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3">Attendee</th>
                  <th className="px-2 py-3">Ticket code</th>
                  <th className="px-2 py-3">Tickets</th>
                  <th className="px-2 py-3">Booked</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{a.name}</p>
                      <p className="text-xs text-muted">{a.email}</p>
                    </td>
                    <td className="px-2 py-3 font-semibold tracking-wide">{a.ticketCode}</td>
                    <td className="px-2 py-3">{a.tickets}</td>
                    <td className="px-2 py-3 text-muted">{formatEventDate(a.bookedAt)}</td>
                    <td className="px-4 py-3">
                      {a.status === 'CANCELLED' ? <Badge tone="danger">Cancelled</Badge> : a.checkedInAt ? <Badge tone="success">Checked in {formatTime(a.checkedInAt)}</Badge> : <Badge tone="brand">Not arrived</Badge>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </>
  );
}
