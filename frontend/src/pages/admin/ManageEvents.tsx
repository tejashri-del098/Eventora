import { Download, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { AdminHeader } from '../../components/layout/AdminLayout';
import { Badge } from '../../components/ui/Badge';
import { Button, ButtonLink } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';
import { useAdminEvents, useBulkStatus, useDeleteEvent } from '../../hooks/admin';
import { downloadFile } from '../../lib/api';
import { formatEventDate, pluralize } from '../../lib/format';
import type { EventItem } from '../../lib/types';

export function ManageEvents() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('date');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulk, setBulk] = useState<'PUBLISHED' | 'DRAFT' | null>(null);
  const [toDelete, setToDelete] = useState<EventItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const { data: events, isLoading } = useAdminEvents({ q: q || undefined, status: status || undefined, sort });
  const bulkStatus = useBulkStatus();
  const remove = useDeleteEvent();
  const toast = useToast();

  const all = events ?? [];
  const allSelected = all.length > 0 && all.every((e) => selected.has(e.id));
  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const applyBulk = () => {
    if (!bulk) return;
    bulkStatus.mutate(
      { ids: [...selected], status: bulk },
      {
        onSuccess: (r) => {
          toast.success(`${pluralize(r.updated, 'event')} ${bulk === 'DRAFT' ? 'unpublished' : 'published'}.`);
          setSelected(new Set());
          setBulk(null);
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  const exportCsv = () => downloadFile('/admin/bookings/export.csv', {}, 'eventora-bookings.csv').catch((e: Error) => toast.error(e.message));

  return (
    <>
      <AdminHeader
        crumb="Manage events"
        title="Manage events"
        subtitle="Publish, edit, and organize the events in your workspace."
        actions={
          <>
            <Button variant="secondary" onClick={exportCsv}>
              <Download className="size-4" /> Export bookings CSV
            </Button>
            <ButtonLink to="/admin/events/new">
              <Plus className="size-4" /> Add event
            </ButtonLink>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <label className="relative min-w-60 flex-1">
          <span className="sr-only">Search events</span>
          <Search className="pointer-events-none absolute left-3 top-3 size-5 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, code or venue" className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-3 outline-none focus:border-brand" />
        </label>
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className="h-11 rounded-xl border border-line bg-surface px-3 font-semibold">
          <option value="">Any status</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
        </select>
        <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)} className="h-11 rounded-xl border border-line bg-surface px-3 font-semibold">
          <option value="date">Sort: Date</option>
          <option value="bookings">Sort: Tickets sold</option>
          <option value="popularity">Sort: % sold</option>
          <option value="name">Sort: Name</option>
        </select>
      </div>


      {isLoading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : all.length === 0 ? (
        <EmptyState title="No events match" body="Try a different search or status filter." />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line text-xs font-bold uppercase tracking-wide text-muted">
              <tr>
                <th className="w-10 px-4 py-3">
                  <input type="checkbox" aria-label="Select all events" checked={allSelected} onChange={() => setSelected(allSelected ? new Set() : new Set(all.map((e) => e.id)))} className="size-4 accent-[var(--brand)]" />
                </th>
                <th className="px-2 py-3">Event</th>
                <th className="px-2 py-3">Date</th>
                <th className="px-2 py-3">Status</th>
                <th className="px-2 py-3">Seats sold</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {all.map((e) => (
                <tr key={e.id} className={selected.has(e.id) ? 'bg-brand-soft/40' : ''}>
                  <td className="px-4 py-3">
                    <input type="checkbox" aria-label={`Select ${e.name}`} checked={selected.has(e.id)} onChange={() => toggle(e.id)} className="size-4 accent-[var(--brand)]" />
                  </td>
                  <td className="px-2 py-3">
                    <Link to={`/events/${e.id}`} className="font-semibold hover:underline">{e.name}</Link>
                    <p className="text-xs text-muted">{e.code} · {e.venue}</p>
                  </td>
                  <td className="px-2 py-3 text-muted">{formatEventDate(e.startsAt)}</td>
                  <td className="px-2 py-3">
                    {e.hasStarted ? <Badge>Past</Badge> : e.status === 'DRAFT' ? <Badge tone="warn">Draft</Badge> : e.isSoldOut ? <Badge tone="danger">Sold out</Badge> : <Badge tone="success">Published</Badge>}
                  </td>
                  <td className="px-2 py-3">
                    <span className="font-semibold">{e.ticketsSold}</span>
                    <span className="text-muted"> / {e.totalSeats}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <ButtonLink to={`/admin/events/${e.id}/edit`} variant="ghost" size="sm" aria-label={`Edit ${e.name}`}>
                        <Pencil className="size-4" /> Edit
                      </ButtonLink>
                      <Button variant="danger-ghost" size="sm" aria-label={`Delete ${e.name}`} onClick={() => { setDeleteError(null); setToDelete(e); }}>
                        <Trash2 className="size-4" /> Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {selected.size > 0 && (
        <div role="region" aria-label="Bulk actions" className="sticky bottom-4 z-20 mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-brand/30 bg-surface px-4 py-3 text-sm shadow-xl">
          <span className="font-bold text-brand-ink">{pluralize(selected.size, 'event')} selected</span>
          <Button size="sm" variant="secondary" onClick={() => setBulk('PUBLISHED')}>Publish</Button>
          <Button size="sm" variant="secondary" onClick={() => setBulk('DRAFT')}>Unpublish</Button>
          <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>Clear selection</Button>
        </div>
      )}

      <Modal
        open={Boolean(bulk)}
        onClose={() => setBulk(null)}
        title={bulk === 'DRAFT' ? `Unpublish ${pluralize(selected.size, 'event')}?` : `Publish ${pluralize(selected.size, 'event')}?`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setBulk(null)}>{bulk === 'DRAFT' ? 'Keep published' : 'Cancel'}</Button>
            <Button variant={bulk === 'DRAFT' ? 'danger' : 'primary'} loading={bulkStatus.isPending} onClick={applyBulk}>
              {bulk === 'DRAFT' ? 'Unpublish events' : 'Publish events'}
            </Button>
          </>
        }
      >
        {bulk === 'DRAFT' ? 'These events will no longer appear in Explore. Existing bookings will be kept.' : 'These events will appear in Explore and open for booking.'}
      </Modal>

      <Modal
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title={`Delete ${toDelete?.name ?? 'event'}?`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setToDelete(null)}>Keep event</Button>
            <Button
              variant="danger"
              loading={remove.isPending}
              onClick={() =>
                toDelete &&
                remove.mutate(toDelete.id, {
                  onSuccess: () => {
                    toast.success('Event deleted.');
                    setToDelete(null);
                  },
                  onError: (err) => setDeleteError(err.message),
                })
              }
            >
              Delete event
            </Button>
          </>
        }
      >
        <p>This removes the event permanently. Events with active bookings can’t be deleted — unpublish them instead.</p>
        {deleteError && <p role="alert" className="mt-3 rounded-xl bg-danger-soft px-3 py-2 font-medium text-danger">{deleteError}</p>}
      </Modal>
    </>
  );
}
