import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { EventDetail, EventItem } from '../lib/types';

export type SearchParams = {
  q?: string;
  venue?: string;
  category?: string;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'date' | 'price_asc' | 'price_desc' | 'popularity';
};

export const eventKeys = {
  all: ['events'] as const,
  search: (p: SearchParams) => ['events', 'search', p] as const,
  detail: (id: string) => ['events', 'detail', id] as const,
};

export function useUpcomingEvents() {
  return useQuery({ queryKey: [...eventKeys.all, 'upcoming'], queryFn: () => api<EventItem[]>('/events') });
}

export function useSearchEvents(params: SearchParams) {
  return useQuery({
    queryKey: eventKeys.search(params),
    queryFn: () => api<EventItem[]>('/events/search', { query: params }),
    placeholderData: (prev) => prev,
  });
}

export function useEvent(id: string | undefined) {
  return useQuery({ queryKey: eventKeys.detail(id ?? ''), queryFn: () => api<EventDetail>(`/events/${id}`), enabled: Boolean(id) });
}

export function useRecommended() {
  return useQuery({ queryKey: [...eventKeys.all, 'recommended'], queryFn: () => api<{ reason: string; events: EventItem[] }>('/events/recommended') });
}

export function useTrending() {
  return useQuery({ queryKey: [...eventKeys.all, 'trending'], queryFn: () => api<EventItem[]>('/events/trending') });
}

/** Save / unsave with an optimistic heart. */
export function useToggleSave() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, saved }: { id: string; saved: boolean }) => api(`/events/${id}/save`, { method: saved ? 'DELETE' : 'POST' }),
    onMutate: async ({ id, saved }) => {
      await qc.cancelQueries({ queryKey: eventKeys.detail(id) });
      qc.setQueryData<EventDetail>(eventKeys.detail(id), (old) => (old ? { ...old, isSaved: !saved } : old));
      qc.setQueryData<string[]>(['saved-ids'], (old = []) => (saved ? old.filter((x) => x !== id) : [...old, id]));
    },
    onSettled: (_d, _e, { id }) => {
      qc.invalidateQueries({ queryKey: eventKeys.detail(id) });
      qc.invalidateQueries({ queryKey: ['saved'] });
      qc.invalidateQueries({ queryKey: ['saved-ids'] });
    },
  });
}

export function useSaved() {
  return useQuery({ queryKey: ['saved'], queryFn: () => api<EventItem[]>('/saved') });
}

/** Ids of saved events, so every card can show a filled heart. */
export function useSavedIds() {
  return useQuery({ queryKey: ['saved-ids'], queryFn: async () => (await api<EventItem[]>('/saved')).map((e) => e.id), staleTime: 30_000 });
}

export function useWaitlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, join }: { id: string; join: boolean }) =>
      api<{ position: number } | undefined>(`/events/${id}/waitlist`, { method: join ? 'POST' : 'DELETE' }),
    onSuccess: (_d, { id }) => qc.invalidateQueries({ queryKey: eventKeys.detail(id) }),
  });
}
