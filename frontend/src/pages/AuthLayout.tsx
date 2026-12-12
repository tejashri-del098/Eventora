import type { ReactNode } from 'react';
import { EventPoster } from '../components/events/EventPoster';

/** Split layout from the Figma: form card on the left, night-scene panel on the right. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 sm:py-12 md:grid-cols-2">
      <div className="rounded-3xl border border-line bg-surface p-6 sm:p-10">{children}</div>
      <div className="relative hidden min-h-[520px] overflow-hidden rounded-3xl md:block">
        <EventPoster code="GOOD-NIGHTS" category="concert" name="" className="absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night via-night/80 to-transparent p-8 pt-24 text-white">
          <p className="text-3xl font-extrabold">Good nights start here.</p>
          <p className="mt-1 text-indigo-100/90">Your city. Your plans. All in one place.</p>
        </div>
      </div>
    </div>
  );
}
