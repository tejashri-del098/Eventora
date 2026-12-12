import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AdminHeader } from '../../components/layout/AdminLayout';
import { ButtonLink } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { useAdminStats } from '../../hooks/admin';
import { categoryLabel, formatMoney } from '../../lib/format';
import { useThemeColors } from '../../lib/useThemeColors';

const shortDay = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export function Overview() {
  const { data, isLoading } = useAdminStats();
  const c = useThemeColors();

  return (
    <>
      <AdminHeader crumb="Overview" title="Overview" subtitle="How your events are selling right now." actions={<ButtonLink to="/admin/events/new">Add event</ButtonLink>} />
      {isLoading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Total revenue" value={formatMoney(data.totals.revenue)} note={`${data.totals.bookings} confirmed bookings`} />
            <Stat label="Tickets sold" value={data.totals.ticketsSold.toLocaleString()} note={`${data.totals.cancellations} cancellations`} />
            <Stat label="Seats remaining" value={data.totals.seatsRemaining.toLocaleString()} note="Across upcoming events" />
            <Stat label="Upcoming events" value={String(data.totals.upcomingEvents)} note="Published and on sale" />
          </div>

          <Card className="mt-6 p-5 sm:p-6">
            <h2 className="text-lg font-bold">Tickets booked per day</h2>
            <p className="text-sm text-muted">Last 30 days, confirmed bookings</p>
            <div className="mt-4 h-64" role="img" aria-label="Line chart of tickets booked per day over the last 30 days">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.bookingsByDay} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="ticketsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor={c.brand} stopOpacity={0.22} />
                      <stop offset="1" stopColor={c.brand} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke={c.line} />
                  <XAxis dataKey="date" tickFormatter={shortDay} tick={{ fill: c.muted, fontSize: 12 }} axisLine={false} tickLine={false} minTickGap={24} />
                  <YAxis allowDecimals={false} tick={{ fill: c.muted, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ stroke: c.muted, strokeDasharray: '3 3' }}
                    contentStyle={{ background: c.surface, border: '1px solid var(--line)', borderRadius: 12, color: c.ink }}
                    labelFormatter={(v) => shortDay(String(v))}
                    formatter={(value, name) => (name === 'tickets' ? [value, 'Tickets'] : [formatMoney(Number(value)), 'Revenue'])}
                  />
                  <Area isAnimationActive={false} type="monotone" dataKey="tickets" stroke={c.brand} strokeWidth={2} fill="url(#ticketsFill)" activeDot={{ r: 5, strokeWidth: 2, stroke: c.surface }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card className="p-5 sm:p-6">
              <h2 className="text-lg font-bold">Best-selling events</h2>
              <p className="text-sm text-muted">Tickets sold and share of capacity</p>
              <ul className="mt-5 space-y-4">
                {data.topEvents.map((e) => (
                  <li key={e.id}>
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="truncate font-semibold">{e.name}</span>
                      <span className="shrink-0 text-muted">
                        {e.ticketsSold} sold · {Math.round(e.sellThrough * 100)}% · {formatMoney(e.revenue)}
                      </span>
                    </div>
                    <Bar ratio={e.sellThrough} label={`${e.name}: ${Math.round(e.sellThrough * 100)}% of capacity sold`} />
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-5 sm:p-6">
              <h2 className="text-lg font-bold">Tickets by category</h2>
              <p className="text-sm text-muted">All events, confirmed tickets</p>
              <ul className="mt-5 space-y-4">
                {(() => {
                  const max = Math.max(1, ...data.byCategory.map((c) => c.ticketsSold));
                  return [...data.byCategory]
                    .sort((a, b) => b.ticketsSold - a.ticketsSold)
                    .map((c) => (
                      <li key={c.category}>
                        <div className="flex justify-between text-sm">
                          <span className="font-semibold">{categoryLabel(c.category)}</span>
                          <span className="text-muted">{c.ticketsSold}</span>
                        </div>
                        <Bar ratio={c.ticketsSold / max} label={`${categoryLabel(c.category)}: ${c.ticketsSold} tickets`} />
                      </li>
                    ));
                })()}
              </ul>
            </Card>
          </div>
        </>
      )}
    </>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <Card className="p-5">
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className="mt-2 text-3xl font-extrabold tracking-tight">{value}</p>
      <p className="mt-1 text-sm text-muted">{note}</p>
    </Card>
  );
}

function Bar({ ratio, label }: { ratio: number; label: string }) {
  return (
    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-surface-2" title={label} role="img" aria-label={label}>
      <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(2, Math.min(100, ratio * 100))}%` }} />
    </div>
  );
}
