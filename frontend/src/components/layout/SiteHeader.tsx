import { Bell, CalendarDays, ChevronDown, Compass, Heart, LayoutDashboard, LogOut, Menu, Moon, Search, Sun, Ticket, Wallet, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { useNotifications } from '../../hooks/notifications';
import { useAuth } from '../../lib/auth';
import { useTheme } from '../../lib/theme';
import { ButtonLink } from '../ui/Button';
import { Logo } from './Logo';

const NAV = [
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/saved', label: 'Saved', icon: Heart },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/bookings', label: 'My bookings', icon: Ticket },
];

const navClass = ({ isActive }: { isActive: boolean }) =>
  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isActive ? 'text-brand' : 'text-muted hover:text-ink'}`;

export function SiteHeader({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { user, isAdmin, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const { data: notifications } = useNotifications();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const menuRef = useRef<HTMLDivElement>(null);
  const unread = notifications?.unreadCount ?? 0;

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenuOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menuOpen]);

  const doLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Logo to={user ? '/explore' : '/'} />

        {user && (
          <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} className={navClass}>
                {item.label}
              </NavLink>
            ))}
            <NavLink to="/notifications" className={navClass}>
              <span className="inline-flex items-center gap-1.5">
                <Bell className="size-4" /> Notifications
                {unread > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-brand px-1.5 text-[11px] font-bold text-white dark:text-night">{unread}</span>}
              </span>
            </NavLink>
          </nav>
        )}

        <div className="ml-auto flex items-center gap-2">
          {user && (
            <button
              onClick={onOpenPalette}
              className="hidden h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm text-muted transition-colors hover:text-ink xl:flex"
              aria-label="Search events and pages"
            >
              <Search className="size-4" />
              <span>Search</span>
              <kbd className="rounded-md border border-line px-1.5 text-[11px] font-semibold">⌘K</kbd>
            </button>
          )}
          <button onClick={toggle} className="grid size-10 place-items-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-ink" aria-label={theme === 'dark' ? 'Switch to day mode' : 'Switch to night mode'}>
            {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>

          {user ? (
            <>
              <Link to="/notifications" className="relative grid size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 lg:hidden" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}>
                <Bell className="size-5" />
                {unread > 0 && <span className="absolute right-2 top-2 size-2.5 rounded-full bg-brand ring-2 ring-surface" />}
              </Link>
              <div className="relative hidden lg:block" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="flex h-10 max-w-48 items-center gap-2 whitespace-nowrap rounded-xl bg-brand-soft px-3 text-sm font-semibold text-brand-ink"
                >
                  <span className="truncate">{user.name.split(' ')[0]}</span>
                  <ChevronDown className="size-4" />
                </button>
                {menuOpen && (
                  <div role="menu" className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-xl">
                    <p className="truncate px-3 pb-2 pt-1.5 text-xs text-muted">{user.email}</p>
                    <MenuLink to="/wallet" icon={Wallet} label="My Event Wallet" />
                    {isAdmin && <MenuLink to="/admin" icon={LayoutDashboard} label="Admin workspace" />}
                    <button role="menuitem" onClick={doLogout} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-danger hover:bg-surface-2">
                      <LogOut className="size-4" /> Log out
                    </button>
                  </div>
                )}
              </div>
              <button onClick={() => setMobileOpen(true)} className="flex h-10 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold lg:hidden" aria-label="Open menu" aria-expanded={mobileOpen}>
                Menu <Menu className="size-5" />
              </button>
            </>
          ) : (
            <>
              <ButtonLink to="/login" variant="ghost" size="sm">
                Log in
              </ButtonLink>
              <ButtonLink to="/register" size="sm">
                Sign up
              </ButtonLink>
            </>
          )}
        </div>
      </div>

      {mobileOpen && user && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-night/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-x-3 top-3 rounded-2xl border border-line bg-surface p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold">{user.name}</p>
                <p className="text-sm text-muted">{user.email}</p>
              </div>
              <button onClick={() => setMobileOpen(false)} className="grid size-10 place-items-center rounded-xl hover:bg-surface-2" aria-label="Close menu">
                <X className="size-5" />
              </button>
            </div>
            <nav className="mt-4 grid gap-1" aria-label="Mobile">
              {[...NAV, { to: '/wallet', label: 'My Event Wallet', icon: Wallet }, { to: '/notifications', label: 'Notifications', icon: Bell }].map((item) => (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 font-semibold ${isActive ? 'bg-brand-soft text-brand-ink' : 'hover:bg-surface-2'}`}>
                  <item.icon className="size-5" /> {item.label}
                </NavLink>
              ))}
              {isAdmin && (
                <NavLink to="/admin" className="flex items-center gap-3 rounded-xl px-3 py-3 font-semibold hover:bg-surface-2">
                  <LayoutDashboard className="size-5" /> Admin workspace
                </NavLink>
              )}
              <button onClick={doLogout} className="flex items-center gap-3 rounded-xl px-3 py-3 font-semibold text-danger hover:bg-surface-2">
                <LogOut className="size-5" /> Log out
              </button>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}

function MenuLink({ to, icon: Icon, label }: { to: string; icon: typeof Wallet; label: string }) {
  return (
    <Link role="menuitem" to={to} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-surface-2">
      <Icon className="size-4 text-muted" /> {label}
    </Link>
  );
}
