import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { EventPoster } from '../../components/events/EventPoster';
import { AdminHeader } from '../../components/layout/AdminLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input, Select, Textarea } from '../../components/ui/Field';
import { useToast } from '../../components/ui/Toast';
import { useCreateEvent, useUpdateEvent, type EventPayload } from '../../hooks/admin';
import { useEvent } from '../../hooks/events';
import { ApiError } from '../../lib/api';
import { categoryLabel } from '../../lib/format';
import { zonedDayKey, zonedTime, zonedToUtc } from '../../lib/timezone';
import { CATEGORIES } from '../../lib/types';

type Values = {
  code: string;
  name: string;
  description: string;
  venue: string;
  city: string;
  category: string;
  date: string;
  time: string;
  price: string;
  seats: string;
  imageUrl: string;
  status: 'PUBLISHED' | 'DRAFT';
};
type Errors = Partial<Record<keyof Values | 'form', string>>;

const EMPTY: Values = { code: '', name: '', description: '', venue: '', city: '', category: '', date: '', time: '19:00', price: '', seats: '', imageUrl: '', status: 'PUBLISHED' };

/** Client-side validation that mirrors the API schema. */
export function validateEvent(v: Values, isEdit: boolean): Errors {
  const e: Errors = {};
  if (!/^[A-Za-z0-9-]{3,20}$/.test(v.code.trim())) e.code = 'Use 3–20 letters, numbers or dashes.';
  if (!v.name.trim()) e.name = 'Event name is required.';
  if (!v.category) e.category = 'Choose a category.';
  if (!v.date) e.date = 'Pick a date.';
  if (!v.time) e.time = 'Pick a time.';
  if (!v.venue.trim()) e.venue = 'Venue is required.';
  if (!v.city.trim()) e.city = 'City is required.';
  if (v.price === '' || Number(v.price) < 0 || !/^\d+(\.\d{1,2})?$/.test(v.price)) e.price = 'Enter a price like 42 or 42.50.';
  if (!/^\d+$/.test(v.seats) || Number(v.seats) < (isEdit ? 0 : 1)) e.seats = 'Enter a whole number of seats.';
  if (v.imageUrl && !/^https?:\/\/\S+$/.test(v.imageUrl)) e.imageUrl = 'Enter a full image URL starting with https://';
  return e;
}

export function EventForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const { data: existing } = useEvent(id);
  const create = useCreateEvent();
  const update = useUpdateEvent();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    if (!existing) return;
    const d = new Date(existing.startsAt);
    setValues({
      code: existing.code,
      name: existing.name,
      description: existing.description,
      venue: existing.venue,
      city: existing.city,
      category: existing.category,
      date: zonedDayKey(d),
      time: zonedTime(d),
      price: String(existing.price),
      seats: String(existing.totalSeats),
      imageUrl: existing.imageUrl ?? '',
      status: existing.status,
    });
  }, [existing]);

  const set = (field: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined, form: undefined }));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found = validateEvent(values, isEdit);
    setErrors(found);
    if (Object.keys(found).length) return;

    const payload: EventPayload = {
      code: values.code.trim(),
      name: values.name.trim(),
      description: values.description.trim(),
      venue: values.venue.trim(),
      city: values.city.trim(),
      category: values.category,
      startsAt: zonedToUtc(values.date, values.time).toISOString(),
      price: Number(values.price),
      imageUrl: values.imageUrl.trim() || null,
      status: values.status,
      ...(isEdit ? { totalSeats: Number(values.seats) } : { seats: Number(values.seats) }),
    };
    const onError = (err: Error) => {
      if (err instanceof ApiError && err.code === 'DUPLICATE_EVENT_CODE') setErrors({ code: err.message });
      else if (err instanceof ApiError && err.code === 'CAPACITY_BELOW_SOLD') setErrors({ seats: err.message });
      else setErrors({ form: err.message });
    };
    const done = (verb: string) => () => {
      toast.success(`Event ${verb}.`);
      navigate('/admin/events');
    };
    if (isEdit && id) update.mutate({ id, body: payload }, { onSuccess: done('updated'), onError });
    else create.mutate(payload, { onSuccess: done(values.status === 'DRAFT' ? 'saved as draft' : 'published'), onError });
  };

  const pending = create.isPending || update.isPending;

  return (
    <>
      <AdminHeader crumb="Manage events" title={isEdit ? 'Edit event' : 'Add event'} subtitle={isEdit ? `Make updates to ${existing?.name ?? 'this event'}.` : 'Create an event and publish it to Explore, or save it as a draft.'} />
      <form onSubmit={onSubmit} noValidate className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <Card className="p-5 sm:p-6">
          <h2 className="text-lg font-bold">Event information</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Input label="Event name" placeholder="e.g. Sunset Sessions" value={values.name} onChange={set('name')} error={errors.name} wrapperClassName="sm:col-span-2" />
            <Input label="Event code" placeholder="e.g. SUNSET-0613" value={values.code} onChange={set('code')} error={errors.code} hint="Unique. Letters, numbers and dashes." />
            <Select label="Category" value={values.category} onChange={set('category')} error={errors.category}>
              <option value="">Choose a category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{categoryLabel(c)}</option>)}
            </Select>
            <Input label="Date" type="date" value={values.date} onChange={set('date')} error={errors.date} />
            <Input label="Time" type="time" value={values.time} onChange={set('time')} error={errors.time} hint="New York time (venue local)" />
            <Input label="Venue" placeholder="Venue name" value={values.venue} onChange={set('venue')} error={errors.venue} />
            <Input label="City" placeholder="e.g. Brooklyn" value={values.city} onChange={set('city')} error={errors.city} />
            <Textarea label="Description" placeholder="Tell guests what to expect." value={values.description} onChange={set('description')} wrapperClassName="sm:col-span-2" />
            <Input label="Ticket price (USD)" inputMode="decimal" placeholder="0.00" value={values.price} onChange={set('price')} error={errors.price} />
            <Input
              label={isEdit ? 'Total capacity' : 'Capacity'}
              inputMode="numeric"
              placeholder="Enter capacity"
              value={values.seats}
              onChange={set('seats')}
              error={errors.seats}
              hint={isEdit && existing ? `${existing.ticketsSold} already sold — use Seat management to add seats quickly.` : undefined}
            />
          </div>
          {errors.form && <p role="alert" className="mt-4 rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">{errors.form}</p>}
          <div className="mt-6 flex flex-wrap gap-2">
            <Button type="submit" loading={pending}>{isEdit ? 'Save changes' : values.status === 'DRAFT' ? 'Save draft' : 'Publish event'}</Button>
            <Link to="/admin/events" className="inline-flex h-11 items-center px-4 text-sm font-semibold text-muted hover:text-ink">Cancel</Link>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="aspect-[4/3]">
              <EventPoster code={values.code || 'NEW-EVENT'} category={values.category || 'other'} name={values.name || 'New event'} imageUrl={values.imageUrl || null} />
            </div>
            <div className="space-y-3 p-4">
              <Badge tone={values.status === 'DRAFT' ? 'warn' : 'success'}>{values.status === 'DRAFT' ? 'Draft' : 'Published'}</Badge>
              <p className="text-sm text-muted">No image? Eventora draws a unique poster from the event code and category.</p>
              <Input label="Image URL (optional)" placeholder="https://…" value={values.imageUrl} onChange={set('imageUrl')} error={errors.imageUrl} />
            </div>
          </Card>
          <Card className="p-4">
            <p className="text-sm font-semibold">Visibility</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(['PUBLISHED', 'DRAFT'] as const).map((s) => (
                <button
                  type="button"
                  key={s}
                  aria-pressed={values.status === s}
                  onClick={() => setValues((v) => ({ ...v, status: s }))}
                  className={`h-10 rounded-xl text-sm font-semibold ${values.status === s ? 'bg-brand-soft text-brand-ink' : 'border border-line'}`}
                >
                  {s === 'PUBLISHED' ? 'Published' : 'Draft'}
                </button>
              ))}
            </div>
          </Card>
        </div>
      </form>
    </>
  );
}
