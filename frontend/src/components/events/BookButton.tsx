import { Ticket } from 'lucide-react';
import { useNavigate } from 'react-router';
import { bookingState } from '../../lib/eventState';
import type { EventItem } from '../../lib/types';
import { Button } from '../ui/Button';

type Props = { event: EventItem; now?: Date; size?: 'sm' | 'md' | 'lg'; className?: string };

/** "Book tickets" — disabled with a reason when the event is sold out or has started. */
export function BookButton({ event, now, size = 'md', className = '' }: Props) {
  const navigate = useNavigate();
  const state = bookingState(event, now);
  return (
    <Button
      size={size}
      className={className}
      disabled={!state.bookable}
      onClick={(e) => {
        e.preventDefault();
        navigate(`/events/${event.id}/checkout`);
      }}
    >
      {state.bookable && <Ticket className="size-4" />}
      {state.label}
    </Button>
  );
}
