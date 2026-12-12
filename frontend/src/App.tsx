import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';
import { GuestOnly, ProtectedRoute } from './components/layout/ProtectedRoute';
import { Spinner } from './components/ui/Spinner';
import { BookingComplete } from './pages/BookingComplete';
import { Calendar } from './pages/Calendar';
import { Checkout } from './pages/Checkout';
import { EventDetail } from './pages/EventDetail';
import { Explore } from './pages/Explore';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { MyBookings } from './pages/MyBookings';
import { NotFound } from './pages/NotFound';
import { Notifications } from './pages/Notifications';
import { Register } from './pages/Register';
import { Saved } from './pages/Saved';
import { Ticket } from './pages/Ticket';
import { Wallet } from './pages/Wallet';

// The admin console (and its chart library) loads only when an admin opens it.
const named = <K extends string>(loader: () => Promise<Record<K, React.ComponentType>>, key: K) => lazy(() => loader().then((m) => ({ default: m[key] })));
const AdminLayout = named(() => import('./components/layout/AdminLayout'), 'AdminLayout');
const Overview = named(() => import('./pages/admin/Overview'), 'Overview');
const ManageEvents = named(() => import('./pages/admin/ManageEvents'), 'ManageEvents');
const EventForm = named(() => import('./pages/admin/EventForm'), 'EventForm');
const SeatManagement = named(() => import('./pages/admin/SeatManagement'), 'SeatManagement');
const Attendees = named(() => import('./pages/admin/Attendees'), 'Attendees');
const CheckIn = named(() => import('./pages/admin/CheckIn'), 'CheckIn');

const Loading = () => (
  <div className="grid min-h-[50vh] place-items-center text-brand">
    <Spinner className="size-8" />
  </div>
);

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Landing />} />
        <Route element={<GuestOnly />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="explore" element={<Explore />} />
          <Route path="events/:id" element={<EventDetail />} />
          <Route path="events/:id/checkout" element={<Checkout />} />
          <Route path="bookings" element={<MyBookings />} />
          <Route path="bookings/:id/complete" element={<BookingComplete />} />
          <Route path="tickets/:id" element={<Ticket />} />
          <Route path="wallet" element={<Wallet />} />
          <Route path="saved" element={<Saved />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="notifications" element={<Notifications />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<ProtectedRoute admin />}>
        <Route
          path="admin"
          element={
            <Suspense fallback={<Loading />}>
              <AdminLayout />
            </Suspense>
          }
        >
          <Route index element={<Overview />} />
          <Route path="events" element={<ManageEvents />} />
          <Route path="events/new" element={<EventForm />} />
          <Route path="events/:id/edit" element={<EventForm />} />
          <Route path="seats" element={<SeatManagement />} />
          <Route path="attendees" element={<Attendees />} />
          <Route path="check-in" element={<CheckIn />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}
