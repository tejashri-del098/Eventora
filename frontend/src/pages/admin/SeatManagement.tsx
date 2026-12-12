import { useState, type FormEvent } from 'react';
import { AdminHeader } from '../../components/layout/AdminLayout';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Field';
import { useToast } from '../../components/ui/Toast';
import { useAddSeats } from '../../hooks/admin';
import { ApiError } from '../../lib/api';
import { EventPicker, useSelectedEvent } from './EventPicker';

export function SeatManagement() {
  const { events, event, select } = useSelectedEvent();
  const [seats, setSeats] = useState('');
  const [error, setError] = useState<string | null>(null);
  const addSeats = useAddSeats();
  const toast = useToast();
  const n = Number(seats);
  const valid = /^\d+$/.test(seats) && n >= 1;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!event) return;
    if (!valid) return setError('Enter a whole number of seats, at least 1.');
    addSeats.mutate(
      { id: event.id, seats: n },
      {
        onSuccess: (updated) => {
          toast.success(`Added ${n} seats. ${updated.seatsAvailable} now available.`);
          setSeats('');
        },
        onError: (err) => setError(err instanceof ApiError ? err.message : 'Could not add seats.'),
      },
    );
  };

  const pct = event && event.totalSeats ? Math.round((event.ticketsSold / event.totalSeats) * 100) : 0;

  return (
    <>
      <AdminHeader crumb="Seat management" title="Seat management" subtitle="Review inventory and adjust available capacity." />
      <Card className="p-5">
        <EventPicker events={events} value={event?.id} onChange={select} />
      </Card>
      {event && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Tile label="Total capacity" value={event.totalSeats} note="General admission" />
            <Tile label="Seats booked" value={event.ticketsSold} note={`${pct}% occupancy`} />
            <Tile label="Seats available" value={event.seatsAvailable} note={event.isSoldOut ? 'Sold out — waitlist active' : `${100 - pct}% available`} />
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card className="p-5 sm:p-6">
              <h2 className="text-lg font-bold">Capacity by ticket type</h2>
              <p className="mt-4 text-sm font-semibold">General admission</p>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`${pct}% of seats booked`}>
                <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-2 text-sm text-muted">
                {event.ticketsSold} booked · {event.seatsAvailable} available
              </p>
            </Card>
            <Card className="p-5 sm:p-6">
              <h2 className="text-lg font-bold">Add seats</h2>
              <form onSubmit={onSubmit} className="mt-4 space-y-4" noValidate>
                <Input
                  label="Additional seats"
                  inputMode="numeric"
                  placeholder="e.g. 20"
                  value={seats}
                  onChange={(e) => {
                    setSeats(e.target.value);
                    setError(null);
                  }}
                  error={error ?? undefined}
                  hint={valid ? `New capacity: ${event.totalSeats + n} seats. Availability will increase to ${event.seatsAvailable + n}.` : 'People on the waitlist are notified when a sold-out event gets new seats.'}
                />
                <Button type="submit" loading={addSeats.isPending} disabled={!seats}>
                  {valid ? `Add ${n} seats` : 'Add seats'}
                </Button>
              </form>
            </Card>
          </div>
        </>
      )}
    </>
  );
}

function Tile({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <Card className="p-5">
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className="mt-2 text-4xl font-extrabold">{value.toLocaleString()}</p>
      <p className="mt-1 text-sm font-medium text-brand">{note}</p>
    </Card>
  );
}
