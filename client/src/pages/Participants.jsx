import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Search, Users } from 'lucide-react';
import api from '../services/api';
export default function Participants() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    Promise.all([api.get(`/events/${id}`), api.get(`/events/${id}/registrations`)])
      .then(([e, r]) => {
        setEvent(e.data.event);
        setRows(r.data.registrations);
      })
      .catch((e) => setError(e.response?.data?.message || 'Could not load participants'));
  }, [id]);
  async function exportCsv() {
    try {
      const response = await api.get(`/events/${id}/export`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${event?.slug || 'participants'}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError('CSV export failed');
    }
  }
  const filtered = rows.filter(
    (r) =>
      JSON.stringify(
        r.participant instanceof Map ? Object.fromEntries(r.participant) : r.participant || {}
      )
        .toLowerCase()
        .includes(q.toLowerCase()) || r.registrationId.toLowerCase().includes(q.toLowerCase())
  );
  return (
    <>
      <Link
        to={`/events/${id}/edit`}
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft size={16} /> Back to event
      </Link>
      <div className="mb-7 mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">ATTENDEE MANAGEMENT</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Participants</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {event?.name || 'Loading event'} · {rows.length} registrations
          </p>
        </div>
        <button
          onClick={exportCsv}
          disabled={!rows.length}
          className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download size={16} /> Export CSV
        </button>
      </div>
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="mb-4 flex h-10 max-w-sm items-center gap-2 rounded-md border border-slate-200 bg-white px-3 shadow-sm">
        <Search size={16} className="text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search participants…"
          aria-label="Search participants"
          className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
        />
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-4">Registration</th>
              <th className="px-5 py-4">Participant details</th>
              <th className="px-5 py-4">Ticket</th>
              <th className="px-5 py-4">Registered</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((r) => (
              <tr key={r._id}>
                <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-bold">
                  {r.registrationId}
                </td>
                <td className="px-5 py-4">
                  {Object.entries(
                    r.participant instanceof Map
                      ? Object.fromEntries(r.participant)
                      : r.participant || {}
                  ).map(([k, v]) => (
                    <div key={k} className="text-slate-600">
                      <span className="font-semibold text-slate-800">{k}: </span>
                      {String(v)}
                    </div>
                  ))}
                </td>
                <td className="px-5 py-4">{r.ticketName}</td>
                <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                  {new Date(r.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtered.length && (
          <div className="p-12 text-center text-sm text-slate-500">
            <Users className="mx-auto mb-3 text-slate-300" />
            No participants found.
          </div>
        )}
      </div>
    </>
  );
}
