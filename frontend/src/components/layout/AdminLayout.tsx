import { ArrowLeft, Armchair, LayoutDashboard, ListChecks, Menu, Moon, QrCode, Sun, Users, X } from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../lib/auth';
import { useTheme } from '../../lib/theme';
import { Spinner } from '../ui/Spinner';
import { Logo } from './Logo';

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/events', label: 'Manage events', icon: ListChecks },
  { to: '/admin/seats', label: 'Seat management', icon: Armchair },
  { to: '/admin/attendees', label: 'Attendees', icon: Users },
  { to: '/admin/check-in', label: 'QR check-in', icon: QrCode },
];

/** Admin workspace: dark sidebar on desktop, top bar + drawer on mobile. */
export function AdminLayout() {
  const { user } = useAuth();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);

  const sidebar = (
    <div className="flex h-full flex-col bg-night px-4 py-5 text-indigo-100">
      <Logo to="/admin" inverted />
      <p className="mt-6 px-3 text-[11px] font-bold uppercase tracking-wider text-indigo-300/70">Workspace</p>
      <nav className="mt-2 grid gap-1" aria-label="Admin">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${isActive ? 'bg-white/12 text-white' : 'text-indigo-200/80 hover:bg-white/6 hover:text-white'}`}
          >
            <Icon className="size-[18px]" /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto space-y-1 border-t border-white/10 pt-4">
        <button onClick={toggle} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-indigo-200/80 hover:bg-white/6 hover:text-white">
          {theme === 'dark' ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />} {theme === 'dark' ? 'Day mode' : 'Night mode'}
        </button>
        <NavLink to="/explore" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-indigo-200/80 hover:bg-white/6 hover:text-white">
          <ArrowLeft className="size-[18px]" /> Back to site
        </NavLink>
        <p className="truncate px-3 pt-2 text-xs text-indigo-300/70">Signed in as {user?.email}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[256px_1fr]">
      <aside className="sticky top-0 hidden h-dvh lg:block">{sidebar}</aside>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-night px-4 text-white lg:hidden">
        <Logo to="/admin" inverted />
        <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-sm font-semibold" aria-label="Open admin menu">
          Admin menu <Menu className="size-5" />
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72">
            {sidebar}
            <button onClick={() => setOpen(false)} className="absolute right-3 top-4 grid size-9 place-items-center rounded-lg text-white" aria-label="Close admin menu">
              <X className="size-5" />
            </button>
          </div>
        </div>
      )}
      <main id="main" className="min-w-0 px-4 py-6 sm:px-8 sm:py-8">
        <Suspense fallback={<div className="grid min-h-[50vh] place-items-center text-brand"><Spinner className="size-8" /></div>}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}

export function AdminHeader({ crumb, title, subtitle, actions }: { crumb: string; title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-sm text-muted">Workspace / {crumb}</p>
        <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
