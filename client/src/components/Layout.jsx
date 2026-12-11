import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { CalendarDays, LayoutDashboard, Plus, LogOut, UserRound } from 'lucide-react';
import useAuthStore from '../store/authStore';
import ThemeToggle from './ui/ThemeToggle';
export default function Layout() {
  const { organization, logout } = useAuthStore();
  const navigate = useNavigate();
  const links = [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/events', label: 'My events', icon: CalendarDays },
  ];
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-slate-200 bg-white px-5 py-6 md:block">
        <Link to="/" className="flex items-center gap-3 text-lg font-semibold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-indigo-600 text-white">
            G
          </span>{' '}
          gather<span className="text-indigo-600">.</span>
        </Link>
        <p className="mb-3 mt-10 px-3 text-xs font-medium uppercase tracking-wider text-slate-400">
          Workspace
        </p>
        <nav className="space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-slate-50 p-4">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-indigo-700">
              <UserRound size={17} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{organization?.name}</p>
              <p className="truncate text-xs text-slate-500">{organization?.email}</p>
            </div>
          </div>
          <button
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
            className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-red-600"
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </aside>
      <main className="md:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border bg-background/90 px-5 backdrop-blur md:px-10">
          <Link to="/" className="font-black md:hidden">
            gather.
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <ThemeToggle />
            <span className="hidden text-sm text-slate-500 sm:inline">{organization?.name}</span>
            <Link
              to="/events/new"
              className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
            >
              <Plus size={16} /> Create event
            </Link>
          </div>
        </header>
        <div className="mx-auto max-w-7xl p-5 md:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
