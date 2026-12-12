import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Review, ReviewSummary } from '../lib/types';
import { eventKeys } from './events';

export function useReviews(eventId: string) {
  return useQuery({ queryKey: ['reviews', eventId], queryFn: () => api<ReviewSummary>(`/events/${eventId}/reviews`) });
}

export function useCreateReview(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { rating: number; comment: string }) => api<Review>(`/events/${eventId}/reviews`, { method: 'POST', body }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews', eventId] });
      qc.invalidateQueries({ queryKey: eventKeys.detail(eventId) });
    },
  });
}
