import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Booking } from '../lib/types';

export function useMyBookings() {
  return useQuery({ queryKey: ['bookings', 'me'], queryFn: () => api<Booking[]>('/bookings/me') });
}

export function useBooking(id: string | undefined) {
  return useQuery({ queryKey: ['bookings', id], queryFn: () => api<Booking>(`/bookings/${id}`), enabled: Boolean(id) });
}

/** Seats change after booking or cancelling, so event data is refreshed too. */
function useRefreshAfterBookingChange() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ['bookings'] });
    qc.invalidateQueries({ queryKey: ['events'] });
    qc.invalidateQueries({ queryKey: ['notifications'] });
  };
}

export function useBookTickets() {
  const refresh = useRefreshAfterBookingChange();
  return useMutation({
    mutationFn: ({ eventId, tickets }: { eventId: string; tickets: number }) =>
      api<Booking>(`/events/${eventId}/book`, { method: 'POST', body: { tickets } }),
    onSuccess: refresh,
  });
}

export function useCancelBooking() {
  const refresh = useRefreshAfterBookingChange();
  return useMutation({
    mutationFn: (bookingId: string) => api<Booking>(`/bookings/${bookingId}/cancel`, { method: 'POST' }),
    onSuccess: refresh,
  });
}
