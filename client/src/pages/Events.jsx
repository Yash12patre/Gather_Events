import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, CalendarDays, Users, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import api from '../services/api';
export default function Events() {
  const [events, setEvents] = useState([]);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  async function load() {
    try {
      const { data } = await api.get('/events');
      setEvents(data.events);
    } catch (e) {
      setError(e.response?.data?.message || 'Unable to load events');
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function remove(id) {
    if (!confirm('Delete this event and its registrations? This cannot be undone.')) return;
    try {
      await api.delete(`/events/${id}`);
      load();
    } catch (e) {
      setError(e.response?.data?.message || 'Delete failed');
    }
  }
  const filtered = events.filter((e) => e.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">EVENT LIBRARY</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">My events</h1>
          <p className="mt-1 text-sm text-muted-foreground">Create, publish and manage your events.</p>
        </div>
        <Link
          to="/events/new"
          className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
        >
          <Plus size={17} /> New event
        </Link>
      </div>
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="mb-5 flex h-10 max-w-sm items-center gap-2 rounded-md border border-slate-200 bg-white px-3 shadow-sm">
        <Search size={17} className="text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search events…"
          aria-label="Search events"
          className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
        />
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((e) => (
          <article
            key={e._id}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex h-36 items-center justify-center bg-gradient-to-br from-indigo-100 via-violet-50 to-slate-100">
              {e.banner ? (
                <img
                  src={`${import.meta.env.VITE_SERVER_URL || ''}${e.banner}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <CalendarDays size={42} className="text-indigo-300" />
              )}
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold">{e.name}</h3>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${e.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}
                >
                  {e.isPublished ? 'Published' : 'Draft'}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-500">
                {e.description || 'No event description yet.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <CalendarDays size={14} />
                  {e.date ? new Date(e.date).toLocaleDateString() : 'Date TBD'}
                </span>
                <span className="flex items-center gap-1">
                  <Users size={14} />
                  {e.registrationCount || 0} registrations
                </span>
              </div>
              <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
                <Link
                  to={`/events/${e._id}/edit`}
                  className="flex flex-1 items-center justify-center gap-2 rounded-md bg-secondary py-2 text-sm font-medium text-secondary-foreground transition-colors hover:bg-accent"
                >
                  <Pencil size={14} /> Manage
                </Link>
                {e.isPublished && (
                  <Link
                    target="_blank"
                    to={`/event/${e.slug}`}
                    className="grid w-10 place-items-center rounded-lg border border-slate-200 text-slate-500"
                  >
                    <ExternalLink size={15} />
                  </Link>
                )}
                <button
                  onClick={() => remove(e._id)}
                  className="grid w-10 place-items-center rounded-lg border border-slate-200 text-slate-400 hover:text-red-600"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center text-sm text-slate-500">
          No matching events found.
        </div>
      )}
    </>
  );
}
