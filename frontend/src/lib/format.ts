/** Display helpers. Event dates render in the venue's time zone (see timezone.ts). */
import { EVENT_TZ } from './timezone';


export function formatPrice(amount: number): string {
  if (amount === 0) return 'Free';
  const whole = Number.isInteger(amount);
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
}

/** Always two decimals — for totals and receipts. */
export function formatMoney(amount: number): string {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });
}

/** "Sat, Jun 13 · 7:00 PM" */
export function formatEventDate(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: EVENT_TZ });
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: EVENT_TZ });
  return `${day} · ${time}`;
}

/** "Saturday, June 13, 2026" */
export function formatLongDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: EVENT_TZ });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: EVENT_TZ });
}

/** "7:00 PM EDT" — used where the time zone should be explicit. */
export function formatTimeWithZone(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: EVENT_TZ, timeZoneName: 'short' });
}

/** "2 min ago", "Yesterday", "Jun 4" */
export function timeAgo(iso: string, now: Date = new Date()): string {
  const diff = (now.getTime() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  if (diff < 172800) return 'Yesterday';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** "Starts in 2d 4h" / "Starts in 3h 12m" / "Happening now" */
export function countdown(iso: string, now: Date = new Date()): string {
  const ms = new Date(iso).getTime() - now.getTime();
  if (ms <= 0) return 'Happening now';
  const mins = Math.floor(ms / 60000);
  const days = Math.floor(mins / 1440);
  const hours = Math.floor((mins % 1440) / 60);
  if (days > 0) return `Starts in ${days}d ${hours}h`;
  return `Starts in ${hours}h ${mins % 60}m`;
}

export const pluralize = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export const categoryLabel = (c: string) =>
  ({ concert: 'Music', conference: 'Talks', sports: 'Sports', theatre: 'Theatre', comedy: 'Comedy', festival: 'Festivals', food: 'Food & drink', arts: 'Arts & culture', other: 'Other' })[c] ?? c;
