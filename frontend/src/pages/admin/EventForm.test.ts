import { validateEvent } from './EventForm';

const valid = {
  code: 'SUNSET-0613',
  name: 'Sunset Sessions',
  description: '',
  venue: 'Pier 15',
  city: 'Manhattan',
  category: 'concert',
  date: '2026-06-13',
  time: '19:00',
  price: '42.50',
  seats: '200',
  imageUrl: '',
  status: 'PUBLISHED' as const,
};

describe('admin event form validation', () => {
  it('accepts a complete event', () => {
    expect(validateEvent(valid, false)).toEqual({});
  });

  it('flags every required field', () => {
    const errors = validateEvent({ ...valid, code: 'x', name: '', category: '', date: '', venue: '', city: '', price: '', seats: '' }, false);
    expect(Object.keys(errors).sort()).toEqual(['category', 'city', 'code', 'date', 'name', 'price', 'seats', 'venue']);
  });

  it('rejects bad prices, fractional seats and non-http image URLs', () => {
    expect(validateEvent({ ...valid, price: '4.999' }, false).price).toBeDefined();
    expect(validateEvent({ ...valid, seats: '2.5' }, false).seats).toBeDefined();
    expect(validateEvent({ ...valid, seats: '0' }, false).seats).toBeDefined();
    expect(validateEvent({ ...valid, imageUrl: 'javascript:alert(1)' }, false).imageUrl).toBeDefined();
  });
});
