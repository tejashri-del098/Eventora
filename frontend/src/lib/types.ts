/** Shapes returned by the Eventora API (see backend DTO mappers). */
export type Role = 'USER' | 'ADMIN';
export type User = { id: string; name: string; email: string; role: Role };
export type AuthResponse = { token: string; user: User };

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'comedy', 'festival', 'food', 'arts', 'other'] as const;
export type Category = (typeof CATEGORIES)[number];

export type EventItem = {
  id: string;
  code: string;
  name: string;
  description: string;
  venue: string;
  city: string;
  category: Category;
  startsAt: string;
  price: number;
  totalSeats: number;
  seatsAvailable: number;
  ticketsSold: number;
  imageUrl: string | null;
  status: 'PUBLISHED' | 'DRAFT';
  isSoldOut: boolean;
  hasStarted: boolean;
  averageRating: number | null;
  reviewCount: number;
};

export type EventDetail = EventItem & {
  isSaved: boolean;
  onWaitlist: boolean;
  canReview: boolean;
  myReview: { id: string; rating: number; comment: string; createdAt: string } | null;
};

export type Booking = {
  id: string;
  ticketCode: string;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: 'CONFIRMED' | 'CANCELLED';
  bookedAt: string;
  cancelledAt: string | null;
  checkedInAt: string | null;
  canCancel: boolean;
  event: EventItem;
};

export type NotificationItem = {
  id: string;
  type: 'BOOKING_CONFIRMED' | 'BOOKING_CANCELLED' | 'EVENT_REMINDER' | 'WAITLIST_SEATS' | 'EVENT_UPDATED';
  title: string;
  body: string;
  link: string | null;
  read: boolean;
  createdAt: string;
};

export type Review = { id: string; rating: number; comment: string; createdAt: string; author: { name: string } };
export type ReviewSummary = {
  average: number | null;
  count: number;
  distribution: Record<'1' | '2' | '3' | '4' | '5', number>;
  items: Review[];
};

export type AdminStats = {
  totals: { revenue: number; ticketsSold: number; seatsRemaining: number; upcomingEvents: number; bookings: number; cancellations: number };
  bookingsByDay: { date: string; tickets: number; revenue: number }[];
  topEvents: { id: string; name: string; ticketsSold: number; revenue: number; sellThrough: number }[];
  byCategory: { category: string; ticketsSold: number }[];
};

export type Attendee = {
  id: string;
  ticketCode: string;
  name: string;
  email: string;
  tickets: number;
  status: string;
  bookedAt: string;
  checkedInAt: string | null;
};

export type CheckInResult = {
  result: 'VALID' | 'VALID_CHECKED_IN' | 'ALREADY_CHECKED_IN' | 'CANCELLED' | 'NOT_FOUND' | 'WRONG_EVENT';
  checkedInAt?: string;
  booking?: Attendee & { event: { id: string; name: string; startsAt: string } };
};
