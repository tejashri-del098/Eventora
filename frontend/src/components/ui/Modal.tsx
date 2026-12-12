import { useEffect, useRef, type ReactNode } from 'react';

type ModalProps = { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; size?: 'sm' | 'md' };

/** Accessible dialog built on <dialog>: focus trapping, Esc to close and backdrop click. */
export function Modal({ open, onClose, title, children, footer, size = 'sm' }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    // Fall back to the `open` attribute where showModal isn't available (older browsers, jsdom).
    if (open && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    if (!open && dialog.open) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="modal-title"
      className={`m-auto w-[calc(100%-2rem)] ${size === 'sm' ? 'max-w-md' : 'max-w-xl'} rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-night/60 backdrop:backdrop-blur-sm`}
    >
      {open && (
        <div className="p-6">
          <h2 id="modal-title" className="text-xl font-bold">
            {title}
          </h2>
          <div className="mt-2 text-[15px] leading-relaxed text-muted">{children}</div>
          {footer && <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}
