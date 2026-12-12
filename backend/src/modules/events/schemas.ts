import { z } from 'zod';

export const CATEGORIES = [
  'concert',
  'conference',
  'sports',
  'theatre',
  'comedy',
  'festival',
  'food',
  'arts',
  'other',
] as const;

export const EVENT_STATUSES = ['PUBLISHED', 'DRAFT'] as const;

const money = z
  .number({ error: 'Must be a number.' })
  .min(0, 'Price cannot be negative.')
  .max(100_000, 'Price is too high.')
  .refine((n) => Number.isInteger(Math.round(n * 100)) && Math.abs(n * 100 - Math.round(n * 100)) < 1e-6, 'Use at most 2 decimal places.');

const seatCount = z.number({ error: 'Must be a whole number.' }).int('Must be a whole number.').min(1, 'Must be at least 1.').max(1_000_000);

/** Fields shared by create and update. */
const eventFields = {
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{3,20}$/, 'Use 3–20 letters, numbers or dashes.'),
  name: z.string().trim().min(1, 'Name is required.').max(120),
  description: z.string().trim().max(2000),
  venue: z.string().trim().min(1, 'Venue is required.').max(120),
  city: z.string().trim().min(1, 'City is required.').max(80),
  category: z.enum(CATEGORIES, { error: `Category must be one of: ${CATEGORIES.join(', ')}.` }),
  startsAt: z.iso.datetime({ offset: true, error: 'Use an ISO date-time, e.g. 2026-06-13T19:00:00Z.' }).transform((s) => new Date(s)),
  price: money,
  imageUrl: z.url('Enter a valid image URL.').nullable(),
  status: z.enum(EVENT_STATUSES),
};

export const createEventSchema = z.object({
  ...eventFields,
  description: eventFields.description.default(''),
  imageUrl: eventFields.imageUrl.optional(),
  status: eventFields.status.default('PUBLISHED'),
  seats: seatCount,
});

export const updateEventSchema = z
  .object({ ...eventFields, totalSeats: seatCount.or(z.literal(0)) })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Send at least one field to update.');

export const addSeatsSchema = z.object({ seats: seatCount });

/** Accepts YYYY-MM-DD or a full ISO date-time. */
const dateParam = z
  .string()
  .refine((s) => /^\d{4}-\d{2}-\d{2}$/.test(s) || !Number.isNaN(Date.parse(s)), 'Use YYYY-MM-DD or an ISO date-time.')
  .refine((s) => !Number.isNaN(Date.parse(s)), 'Invalid date.');

const priceParam = z.coerce.number().min(0);

export const searchQuerySchema = z
  .object({
    q: z.string().trim().max(100).optional(),
    venue: z.string().trim().max(100).optional(),
    category: z.enum(CATEGORIES).optional(),
    from: dateParam.optional(),
    to: dateParam.optional(),
    minPrice: priceParam.optional(),
    maxPrice: priceParam.optional(),
    sort: z.enum(['date', 'price_asc', 'price_desc', 'popularity']).default('date'),
  })
  .refine((v) => v.minPrice === undefined || v.maxPrice === undefined || v.minPrice <= v.maxPrice, {
    message: 'minPrice cannot be greater than maxPrice.',
    path: ['minPrice'],
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type SearchQuery = z.infer<typeof searchQuerySchema>;
