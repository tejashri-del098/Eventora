import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { AdminStats, Attendee, CheckInResult, EventItem } from '../lib/types';

export type EventPayload = {
  code: string;
  name: string;
  description: string;
  venue: string;
  city: string;
  category: string;
  startsAt: string;
  price: number;
  seats?: number;
  totalSeats?: number;
  imageUrl: string | null;
  status: 'PUBLISHED' | 'DRAFT';
};

export function useAdminStats() {
  return useQuery({ queryKey: ['admin', 'stats'], queryFn: () => api<AdminStats>('/admin/stats') });
}

export function useAdminEvents(params: { q?: string; status?: string; sort?: string }) {
  return useQuery({
    queryKey: ['admin', 'events', params],
    queryFn: () => api<EventItem[]>('/admin/events', { query: params }),
    placeholderData: (prev) => prev,
  });
}

export function useAttendees(eventId: string | undefined) {
  return useQuery({ queryKey: ['admin', 'attendees', eventId], queryFn: () => api<Attendee[]>(`/admin/events/${eventId}/attendees`), enabled: Boolean(eventId) });
}

/** Any admin write refreshes admin and public event data. */
function useAdminMutation<TVars, TResult>(fn: (vars: TVars) => Promise<TResult>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin'] });
      qc.invalidateQueries({ queryKey: ['events'] });
    },
  });
}

export const useCreateEvent = () => useAdminMutation((body: EventPayload) => api<EventItem>('/events', { method: 'POST', body }));
export const useUpdateEvent = () =>
  useAdminMutation(({ id, body }: { id: string; body: Partial<EventPayload> }) => api<EventItem>(`/events/${id}`, { method: 'PUT', body }));
export const useDeleteEvent = () => useAdminMutation((id: string) => api(`/events/${id}`, { method: 'DELETE' }));
export const useAddSeats = () =>
  useAdminMutation(({ id, seats }: { id: string; seats: number }) => api<EventItem>(`/events/${id}/add-seats`, { method: 'POST', body: { seats } }));
export const useBulkStatus = () =>
  useAdminMutation((body: { ids: string[]; status: 'PUBLISHED' | 'DRAFT' }) => api<{ updated: number }>('/admin/events/status', { method: 'PATCH', body }));
export const useCheckIn = () =>
  useAdminMutation((body: { code: string; eventId?: string }) => api<CheckInResult>('/admin/check-in', { method: 'POST', body }));
