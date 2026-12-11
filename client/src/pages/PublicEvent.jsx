import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CalendarDays, MapPin, Clock3, CheckCircle2, Users } from 'lucide-react';
import api from '../services/api';
import ThemeToggle from '../components/ui/ThemeToggle';
const base = import.meta.env.VITE_SERVER_URL || '';
export default function PublicEvent() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [answers, setAnswers] = useState({});
  const [ticketId, setTicketId] = useState('');
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api
      .get(`/events/public/${slug}`)
      .then(({ data }) => {
        setEvent(data.event);
        setTicketId(data.event.tickets?.[0]?._id || '');
      })
      .catch((e) => setStatus({ error: e.response?.data?.message || 'Event not found' }));
  }, [slug]);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      const { data } = await api.post(`/events/public/${slug}/register`, { answers, ticketId });
      setStatus({ success: true, ...data });
    } catch (e) {
      setStatus({ error: e.response?.data?.message || 'Registration failed' });
    } finally {
      setBusy(false);
    }
  }
  if (!event)
    return (
      <div className="grid min-h-screen place-items-center p-6 text-slate-500">
        {status?.error || 'Loading event…'}
      </div>
    );
  const tickets = event.tickets || [];
  const open = event.registrationsOpen && tickets.some((t) => t.quantity > t.registered);
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-4">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 font-black text-white">
            G
          </div>
          <span className="font-black">gather.</span>
          <span className="ml-auto hidden text-sm text-slate-500 sm:inline">
            An event by {event.organization?.name}
          </span>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-10">
        <section className="overflow-hidden rounded-3xl bg-slate-900 text-white shadow-xl">
          {event.banner && (
            <img src={`${base}${event.banner}`} className="h-64 w-full object-cover opacity-90" />
          )}
          <div className="p-8 md:p-12">
            <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider">
              {event.category || 'Featured event'}
            </span>
            <h1 className="mt-5 max-w-3xl text-4xl font-black tracking-tight md:text-5xl">
              {event.name}
            </h1>
            <p className="mt-4 max-w-2xl leading-7 text-slate-300">{event.description}</p>
            <div className="mt-7 flex flex-wrap gap-5 text-sm text-slate-300">
              <span className="flex items-center gap-2">
                <CalendarDays size={16} />
                {event.date ? new Date(event.date).toLocaleDateString() : 'Date to be announced'}
              </span>
              <span className="flex items-center gap-2">
                <Clock3 size={16} />
                {event.startTime || 'Time TBA'}
                {event.endTime ? ` – ${event.endTime}` : ''}
              </span>
              <span className="flex items-center gap-2">
                <MapPin size={16} />
                {event.venue || event.mode}
              </span>
            </div>
          </div>
        </section>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <section className="space-y-5">
            {event.sections
              ?.filter((s) => s.enabled !== false)
              .map((s, i) => (
                <article
                  key={s._id || i}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <h2 className="text-xl font-black">{s.title}</h2>
                  {s.content && (
                    <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-600">{s.content}</p>
                  )}
                  {s.items?.length > 0 && (
                    <ul className="mt-3 list-inside list-disc space-y-2 text-slate-600">
                      {s.items.map((x, j) => (
                        <li key={j}>{x}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
          </section>
          <aside>
            <form
              onSubmit={submit}
              className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black">Register now</h2>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                  Free
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500">Save your spot at this event.</p>
              {status?.success ? (
                <div className="mt-6 rounded-xl bg-emerald-50 p-5 text-center">
                  <CheckCircle2 className="mx-auto text-emerald-600" size={34} />
                  <h3 className="mt-3 font-black text-emerald-900">You're registered!</h3>
                  <p className="mt-1 text-sm text-emerald-800">Your registration ID</p>
                  <p className="mt-2 rounded-lg bg-white p-3 font-mono font-bold text-emerald-900">
                    {status.registrationId}
                  </p>
                  <p className="mt-3 text-xs text-emerald-800">Keep this ID for your records.</p>
                </div>
              ) : (
                <>
                  {tickets.length > 0 && (
                    <label className="mt-5 block">
                      <span className="mb-1.5 block text-sm font-semibold">Ticket category</span>
                      <select
                        required
                        value={ticketId}
                        onChange={(e) => setTicketId(e.target.value)}
                        className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      >
                        {tickets.map((t) => (
                          <option key={t._id} value={t._id} disabled={t.registered >= t.quantity}>
                            {t.name} · {Math.max(0, t.quantity - t.registered)} left
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {event.formFields?.map((f) => (
                    <label key={f._id} className="mt-4 block">
                      <span className="mb-1.5 block text-sm font-semibold">
                        {f.label}
                        {f.required ? ' *' : ''}
                      </span>
                      {['select', 'radio'].includes(f.type) ? (
                        <select
                          required={f.required}
                          value={answers[f.name] || ''}
                          onChange={(e) => setAnswers({ ...answers, [f.name]: e.target.value })}
                          className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        >
                          <option value="">Choose…</option>
                          {f.options.map((o) => (
                            <option key={o}>{o}</option>
                          ))}
                        </select>
                      ) : f.type === 'textarea' ? (
                        <textarea
                          required={f.required}
                          onChange={(e) => setAnswers({ ...answers, [f.name]: e.target.value })}
                          placeholder={`Enter ${f.label.toLowerCase()}`}
                          className="min-h-24 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                      ) : (
                        <input
                          required={f.required}
                          type={f.type === 'tel' ? 'tel' : f.type === 'checkbox' ? 'text' : f.type}
                          value={answers[f.name] || ''}
                          onChange={(e) => setAnswers({ ...answers, [f.name]: e.target.value })}
                          placeholder={
                            f.type === 'email'
                              ? 'you@example.com'
                              : f.type === 'tel'
                                ? '+1 (555) 000-0000'
                                : `Enter ${f.label.toLowerCase()}`
                          }
                          className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                      )}
                    </label>
                  ))}
                  {status?.error && (
                    <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                      {status.error}
                    </p>
                  )}
                  <button
                    disabled={busy || !open || !tickets.length}
                    className="mt-6 w-full rounded-xl bg-indigo-600 py-3 font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {!open ? 'Registration closed' : busy ? 'Submitting…' : 'Complete registration'}
                  </button>
                  <p className="mt-3 text-center text-xs text-slate-400">
                    <Users size={12} className="mr-1 inline" />
                    Your information is shared with the organizer.
                  </p>
                </>
              )}
            </form>
          </aside>
        </div>
      </main>
      <footer className="py-8 text-center text-xs text-slate-400">Powered by Gather</footer>
    </div>
  );
}
