import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';
import DatePicker from '../components/ui/DatePicker';
const defaultForm = {
  name: '',
  description: '',
  category: 'Technology',
  date: '',
  startTime: '',
  endTime: '',
  venue: '',
  mode: 'offline',
  organizerName: '',
  contactEmail: '',
  maxRegistrations: 0,
  isPublished: false,
  registrationsOpen: true,
  themeColor: '#4f46e5',
  sections: [
    {
      type: 'about',
      title: 'About the event',
      content: '',
      enabled: true,
    },
    {
      type: 'schedule',
      title: 'Event schedule',
      content: '',
      items: ['10:00 AM — Welcome', '11:00 AM — Main session'],
      enabled: true,
    },
    {
      type: 'faq',
      title: 'Frequently asked questions',
      content: '',
      items: ['How do I attend?', 'Who can participate?'],
      enabled: true,
    },
  ],
  formFields: [
    { label: 'Full name', name: 'fullName', type: 'text', required: true, options: [] },
    { label: 'Email address', name: 'email', type: 'email', required: true, options: [] },
  ],
  tickets: [{ name: 'General', quantity: 100, registered: 0 }],
};
const input =
  'h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm shadow-sm outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';
export default function EventEditor() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(defaultForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState('details');
  const savedTimeoutRef = useRef(null);
  const draftKey = `event-draft-${id || 'new'}`;
  useEffect(
    () => () => {
      if (savedTimeoutRef.current) window.clearTimeout(savedTimeoutRef.current);
    },
    []
  );
  function clearSavedFeedback() {
    setSaved(false);
    if (savedTimeoutRef.current) {
      window.clearTimeout(savedTimeoutRef.current);
      savedTimeoutRef.current = null;
    }
  }
  useEffect(() => {
    if (editing) {
      api
        .get(`/events/${id}`)
        .then(({ data }) => {
          const e = data.event;
          setForm({
            ...defaultForm,
            ...e,
            date: e.date ? new Date(e.date).toISOString().slice(0, 10) : '',
          });
        })
        .catch((e) => setError(e.response?.data?.message || 'Could not load event'));
    } else {
      const draft = localStorage.getItem(draftKey);
      if (draft) {
        try {
          setForm({ ...defaultForm, ...JSON.parse(draft) });
        } catch {}
      }
    }
  }, [id]);
  useEffect(() => {
    if (!editing) localStorage.setItem(draftKey, JSON.stringify(form));
  }, [form]);
  const update = (key, value) => {
    clearSavedFeedback();
    setError('');
    setForm((f) => ({ ...f, [key]: value }));
  };
  const addSection = () =>
    update('sections', [
      ...form.sections,
      { type: 'custom', title: 'New section', content: '', items: [], enabled: true },
    ]);
  const addField = () =>
    update('formFields', [
      ...form.formFields,
      {
        label: 'New field',
        name: `field${Date.now()}`,
        type: 'text',
        required: false,
        options: [],
      },
    ]);
  const addTicket = () =>
    update('tickets', [...form.tickets, { name: 'New ticket', quantity: 50, registered: 0 }]);
  function setAt(key, index, patch) {
    update(
      key,
      form[key].map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  }
  function removeAt(key, index) {
    update(
      key,
      form[key].filter((_, i) => i !== index)
    );
  }
  async function save(e) {
    e?.preventDefault();
    setError('');
    if (!form.name.trim()) {
      setError('Event name is required');
      clearSavedFeedback();
      setTab('details');
      return;
    }
    setBusy(true);
    clearSavedFeedback();
    try {
      const payload = {
        ...form,
        date: form.date || null,
        maxRegistrations: Number(form.maxRegistrations) || 0,
        tickets: form.tickets.map((t) => ({
          ...t,
          quantity: Number(t.quantity) || 0,
          registered: Number(t.registered) || 0,
        })),
      };
      let result;
      if (editing) result = await api.put(`/events/${id}`, payload);
      else result = await api.post('/events', payload);
      localStorage.removeItem(draftKey);
      setSaved(true);
      toast.success('Event saved');
      savedTimeoutRef.current = window.setTimeout(() => {
        setSaved(false);
        savedTimeoutRef.current = null;
      }, 2500);
      navigate(`/events/${result.data.event._id}/edit`, { replace: true });
    } catch (e) {
      setSaved(false);
      setError(e.response?.data?.message || 'Could not save event');
    } finally {
      setBusy(false);
    }
  }
  const tabs = [
    ['details', 'Event details'],
    ['page', 'Landing page'],
    ['form', 'Registration form'],
    ['tickets', 'Tickets & capacity'],
  ];
  const activeStep = tabs.findIndex(([key]) => key === tab);
  function goToTab(nextTab) {
    clearSavedFeedback();
    setTab(nextTab);
  }
  return (
    <>
      <div className="mb-6">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft size={16} /> Back to events
        </Link>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-indigo-600">EVENT BUILDER</p>
            <h1 className="mt-1 text-3xl font-black">
              {editing ? 'Manage event' : 'Create an event'}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Build your event, then publish its public registration page.
            </p>
          </div>
          <div className="flex gap-2">
            {editing && (
              <Link
                to={`/events/${id}/participants`}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold"
              >
                Participants
              </Link>
            )}
            {editing && form.slug && (
              <Link
                to={`/event/${form.slug}`}
                target="_blank"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold"
              >
                <Eye size={15} /> Preview
              </Link>
            )}
          </div>
        </div>
      </div>
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:block lg:space-y-1">
          {tabs.map(([key, label], i) => (
            <button
              key={key}
              onClick={() => goToTab(key)}
              className={`shrink-0 rounded-xl px-4 py-3 text-left text-sm font-bold lg:w-full ${tab === key ? 'bg-indigo-600 text-white' : 'bg-white text-slate-500 hover:bg-indigo-50 hover:text-indigo-700'}`}
            >
              <span className="mr-2 opacity-70">0{i + 1}</span>
              {label}
            </button>
          ))}
        </nav>
        <form
          onSubmit={(e) => e.preventDefault()}
          className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft md:p-7"
        >
          {tab === 'details' && (
            <>
              <h2 className="text-xl font-black">Basic information</h2>
              <p className="mb-6 mt-1 text-sm text-slate-500">
                The essentials attendees need to know.
              </p>
              <div className="grid gap-4 md:grid-cols-2">
                <Field
                  label="Event name *"
                  value={form.name}
                  onChange={(v) => update('name', v)}
                  placeholder="e.g. Product Summit 2027"
                />
                <Field
                  label="Category"
                  value={form.category}
                  onChange={(v) => update('category', v)}
                  placeholder="Technology"
                />
                <div className="md:col-span-2">
                  <Field
                    label="Description"
                    textarea
                    value={form.description}
                    onChange={(v) => update('description', v)}
                    placeholder="Describe your event…"
                  />
                </div>
                <Field
                  label="Event date"
                  type="date"
                  value={form.date}
                  onChange={(v) => update('date', v)}
                  placeholder="Pick the event date"
                />
                <Field
                  label="Venue / location"
                  value={form.venue}
                  onChange={(v) => update('venue', v)}
                  placeholder="Venue or meeting link"
                />
                <Field
                  label="Start time"
                  type="time"
                  value={form.startTime}
                  onChange={(v) => update('startTime', v)}
                />
                <Field
                  label="End time"
                  type="time"
                  value={form.endTime}
                  onChange={(v) => update('endTime', v)}
                />
                <Field
                  label="Organizer name"
                  value={form.organizerName}
                  onChange={(v) => update('organizerName', v)}
                  placeholder="Name of your team or host"
                />
                <Field
                  label="Contact email"
                  type="email"
                  value={form.contactEmail}
                  onChange={(v) => update('contactEmail', v)}
                  placeholder="events@organization.com"
                />
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold">Event format</span>
                  <select
                    className={input}
                    value={form.mode}
                    onChange={(e) => update('mode', e.target.value)}
                  >
                    <option value="offline">In person</option>
                    <option value="online">Online</option>
                  </select>
                </label>
                <Field
                  label="Maximum registrations (0 = unlimited)"
                  type="number"
                  value={form.maxRegistrations}
                  onChange={(v) => update('maxRegistrations', v)}
                />
              </div>
              <div className="mt-6 flex flex-wrap gap-6">
                <Toggle
                  label="Publish event"
                  checked={form.isPublished}
                  onChange={(v) => update('isPublished', v)}
                />
                <Toggle
                  label="Accept registrations"
                  checked={form.registrationsOpen}
                  onChange={(v) => update('registrationsOpen', v)}
                />
              </div>
            </>
          )}
          {tab === 'page' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black">Landing page builder</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Edit and reorder the sections shown on your public event page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addSection}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-700"
                >
                  <Plus size={15} /> Add section
                </button>
              </div>
              <div className="mt-6 space-y-4">
                {form.sections.map((s, i) => (
                  <div key={s._id || i} className="rounded-xl border border-slate-200 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                        Section {i + 1} · {s.type}
                      </span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={i === 0}
                          onClick={() => {
                            const a = [...form.sections];
                            [a[i - 1], a[i]] = [a[i], a[i - 1]];
                            update('sections', a);
                          }}
                          className="rounded p-1.5 hover:bg-slate-100 disabled:opacity-30"
                        >
                          <ChevronUp size={16} />
                        </button>
                        <button
                          type="button"
                          disabled={i === form.sections.length - 1}
                          onClick={() => {
                            const a = [...form.sections];
                            [a[i + 1], a[i]] = [a[i], a[i + 1]];
                            update('sections', a);
                          }}
                          className="rounded p-1.5 hover:bg-slate-100 disabled:opacity-30"
                        >
                          <ChevronDown size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeAt('sections', i)}
                          className="rounded p-1.5 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    <div className="grid gap-3">
                      <Field
                        label="Section heading"
                        value={s.title}
                        onChange={(v) => setAt('sections', i, { title: v })}
                        placeholder="Give this section a title"
                      />
                      <Field
                        label="Content"
                        textarea
                        value={s.content}
                        onChange={(v) => setAt('sections', i, { content: v })}
                        placeholder="Add helpful details for your attendees"
                      />
                      <Toggle
                        label="Show section"
                        checked={s.enabled !== false}
                        onChange={(v) => setAt('sections', i, { enabled: v })}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5">
                <label className="mb-2 block text-sm font-semibold">Accent color</label>
                <input
                  type="color"
                  value={form.themeColor}
                  onChange={(e) => update('themeColor', e.target.value)}
                  className="h-10 w-16 cursor-pointer rounded border"
                />
              </div>
            </>
          )}
          {tab === 'form' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black">Registration form builder</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Choose the information you need from participants.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addField}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-700"
                >
                  <Plus size={15} /> Add field
                </button>
              </div>
              <div className="mt-6 space-y-3">
                {form.formFields.map((f, i) => (
                  <div key={f._id || i} className="rounded-xl border border-slate-200 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                        Field {i + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeAt('formFields', i)}
                        className="text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <Field
                        label="Field label"
                        value={f.label}
                        onChange={(v) =>
                          setAt('formFields', i, {
                            label: v,
                            name:
                              v
                                .toLowerCase()
                                .replace(/[^a-z0-9]+/g, '')
                                .replace(/^\d/, 'field$&') || `field${i}`,
                          })
                        }
                        placeholder="e.g. Company name"
                      />
                      <label>
                        <span className="mb-1.5 block text-sm font-semibold">Field type</span>
                        <select
                          className={input}
                          value={f.type}
                          onChange={(e) => setAt('formFields', i, { type: e.target.value })}
                        >
                          {[
                            'text',
                            'textarea',
                            'email',
                            'tel',
                            'number',
                            'select',
                            'radio',
                            'checkbox',
                            'date',
                          ].map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    {['select', 'radio', 'checkbox'].includes(f.type) && (
                      <Field
                        label="Options (comma separated)"
                        value={(f.options || []).join(', ')}
                        onChange={(v) =>
                          setAt('formFields', i, {
                            options: v
                              .split(',')
                              .map((x) => x.trim())
                              .filter(Boolean),
                          })
                        }
                        placeholder="Option one, Option two"
                      />
                    )}
                    <div className="mt-3">
                      <Toggle
                        label="Required field"
                        checked={f.required}
                        onChange={(v) => setAt('formFields', i, { required: v })}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          {tab === 'tickets' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black">Ticket categories</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    All tickets are free. Set a capacity for each category.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addTicket}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-700"
                >
                  <Plus size={15} /> Add ticket
                </button>
              </div>
              <div className="mt-6 space-y-3">
                {form.tickets.map((t, i) => (
                  <div
                    key={t._id || i}
                    className="grid gap-3 rounded-xl border border-slate-200 p-4 md:grid-cols-[1fr_150px_auto] md:items-end"
                  >
                    <Field
                      label="Ticket name"
                      value={t.name}
                      onChange={(v) => setAt('tickets', i, { name: v })}
                      placeholder="e.g. General admission"
                    />
                    <Field
                      label="Quantity"
                      type="number"
                      value={t.quantity}
                      onChange={(v) => setAt('tickets', i, { quantity: v })}
                    />
                    <button
                      type="button"
                      onClick={() => removeAt('tickets', i)}
                      className="mb-1 rounded-lg p-2.5 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={17} />
                    </button>
                    <p className="text-xs text-slate-500 md:col-span-3">
                      Already registered: {t.registered || 0} · Remaining:{' '}
                      {Math.max(0, Number(t.quantity || 0) - Number(t.registered || 0))}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
            {activeStep > 0 ? (
              <button
                type="button"
                onClick={() => goToTab(tabs[activeStep - 1][0])}
                className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-4 text-sm font-medium shadow-sm transition-colors hover:bg-slate-50"
              >
                <ChevronLeft size={16} /> Previous
              </button>
            ) : (
              <span />
            )}
            {tab === 'tickets' ? (
              <button
                type="button"
                onClick={save}
                disabled={busy}
                className={`inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-medium text-white shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  saved ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {saved ? <Check size={16} /> : <Save size={16} />}
                {busy ? 'Saving…' : saved ? 'Saved' : 'Save event'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => goToTab(tabs[activeStep + 1][0])}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-indigo-600 px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
              >
                Next <ChevronRight size={16} />
              </button>
            )}
          </div>
        </form>
      </div>
    </>
  );
}
function Field({ label, value, onChange, type = 'text', textarea = false, placeholder = '' }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      {textarea ? (
        <textarea
          rows={4}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`${input} h-auto min-h-24 py-2.5 resize-y`}
        />
      ) : type === 'date' ? (
        <DatePicker
          value={value ?? ''}
          onChange={onChange}
          placeholder={placeholder || 'Pick a date'}
        />
      ) : (
        <input
          type={type}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={input}
        />
      )}
    </label>
  );
}
function Toggle({ label, checked, onChange }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
      <input
        type="checkbox"
        checked={!!checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-indigo-600"
      />
      {label}
    </label>
  );
}
