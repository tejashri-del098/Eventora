import { Heart } from 'lucide-react';
import { useToggleSave } from '../../hooks/events';
import { useToast } from '../ui/Toast';

type Props = { eventId: string; eventName: string; saved: boolean; variant?: 'overlay' | 'full' };

/** Heart toggle for the saved list. `overlay` sits on top of a poster. */
export function SaveButton({ eventId, eventName, saved, variant = 'overlay' }: Props) {
  const toggle = useToggleSave();
  const toast = useToast();

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggle.mutate(
      { id: eventId, saved },
      {
        onSuccess: () => toast.success(saved ? 'Removed from your saved events' : 'Saved to your events'),
        onError: () => toast.error('Could not save. Try again.'),
      },
    );
  };

  if (variant === 'full') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors ${
          saved ? 'bg-brand-soft text-brand-ink' : 'border border-line bg-surface hover:bg-surface-2'
        }`}
      >
        <Heart className={`size-4 ${saved ? 'fill-current' : ''}`} />
        {saved ? 'Saved to your events' : 'Save for later'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${eventName} from saved` : `Save ${eventName}`}
      className="grid size-10 place-items-center rounded-xl bg-white/95 text-brand shadow-sm backdrop-blur transition-transform hover:scale-105 active:scale-95"
    >
      <Heart className={`size-[18px] ${saved ? 'fill-current' : ''}`} />
    </button>
  );
}
