import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Users, Activity, ArrowUpRight, Plus, Clock3 } from 'lucide-react';
import api from '../services/api';
export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    Promise.all([api.get('/events/stats'), api.get('/events')])
      .then(([s, e]) => {
        setStats(s.data);
        setEvents(e.data.events.slice(0, 4));
      })
      .catch(() => setError('Could not load dashboard. Check your API connection.'));
  }, []);
  const cards = [
    ['Total events', stats?.totalEvents ?? '—', CalendarDays],
    ['Published events', stats?.activeEvents ?? '—', Activity],
    ['Total registrations', stats?.totalRegistrations ?? '—', Users],
    ['Upcoming events', stats?.upcomingEvents ?? '—', Clock3],
  ];
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">YOUR WORKSPACE</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">A quick look at how your events are doing.</p>
        </div>
        <Link
          to="/events/new"
          className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
        >
          <Plus size={17} /> Create an event
        </Link>
      </div>
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, Icon]) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">{label}</span>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon size={19} />
              </span>
            </div>
            <p className="mt-5 text-3xl font-semibold tracking-tight">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-9 rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="font-semibold">Your recent events</h2>
            <p className="mt-1 text-sm text-slate-500">Keep track of what you're hosting.</p>
          </div>
          <Link to="/events" className="text-sm font-bold text-indigo-600">
            View all <ArrowUpRight className="inline" size={15} />
          </Link>
        </div>
        {events.length ? (
          <div className="divide-y divide-slate-100">
            {events.map((e) => (
              <Link
                to={`/events/${e._id}/edit`}
                key={e._id}
                className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 transition-colors hover:bg-slate-50"
              >
                <div>
                  <p className="font-medium">{e.name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {e.date ? new Date(e.date).toLocaleDateString() : 'Date not set'} ·{' '}
                    {e.registrationCount || 0} registrations
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${e.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}
                >
                  {e.isPublished ? 'Published' : 'Draft'}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
              <CalendarDays />
            </div>
            <h3 className="mt-4 font-bold">Your first event starts here</h3>
            <p className="mt-1 text-sm text-slate-500">
              Create an event and build its public registration page.
            </p>
            <Link
              to="/events/new"
              className="mt-5 inline-flex rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
            >
              Create event
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
