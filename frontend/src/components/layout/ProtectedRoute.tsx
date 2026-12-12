import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../lib/auth';
import { Spinner } from '../ui/Spinner';

/** Requires a logged-in user (and optionally an admin). Remembers where you were going. */
export function ProtectedRoute({ admin = false }: { admin?: boolean }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="grid min-h-[50vh] place-items-center text-brand">
        <Spinner className="size-8" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (admin && !isAdmin) return <Navigate to="/explore" replace />;
  return <Outlet />;
}

/** Login/register pages bounce logged-in users to Explore. */
export function GuestOnly() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/explore" replace /> : <Outlet />;
}
