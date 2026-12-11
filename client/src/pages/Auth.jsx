import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, ArrowRight } from 'lucide-react';
import useAuthStore from '../store/authStore';
import ThemeToggle from '../components/ui/ThemeToggle';
export default function Auth({ mode }) {
  const signup = mode === 'signup';
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    description: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login, signup: register } = useAuthStore();
  const navigate = useNavigate();
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (signup) await register(form);
      else await login({ email: form.email, password: form.password });
      navigate('/');
    } catch (err) {
      console.error('AUTH ERROR:', err);
      console.error('STATUS:', err.response?.status);
      console.error('RESPONSE:', err.response?.data);

      setError(
        err.response?.data?.message ||
        err.message ||
        'Something went wrong. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="relative grid min-h-screen bg-background lg:grid-cols-2">
      <div className="absolute right-5 top-5 z-10">
        <ThemeToggle />
      </div>
      <section className="hidden flex-col justify-between bg-[#111827] p-12 text-white lg:flex">
        <div className="flex items-center gap-3 text-xl font-black">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500">G</span>{' '}
          gather.
        </div>
        <div className="max-w-lg">
          <div className="mb-6 inline-flex rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-indigo-200">
            <CalendarDays size={14} className="mr-2" /> Events, thoughtfully managed
          </div>
          <h1 className="text-5xl font-black leading-tight tracking-tight">
            Bring people together. <span className="text-indigo-400">Make it happen.</span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-slate-300">
            Create beautiful event pages, collect registrations and manage every attendee from one
            simple workspace.
          </p>
        </div>
        <p className="text-sm text-slate-500">A simpler way to host great events.</p>
      </section>
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <span className="text-2xl font-black">
              gather<span className="text-indigo-600">.</span>
            </span>
          </div>
          <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
            Organization workspace
          </p>
          <h2 className="mt-3 text-3xl font-black tracking-tight">
            {signup ? 'Create your account' : 'Welcome back'}
          </h2>
          <p className="mt-2 text-slate-500">
            {signup ? 'Start planning your next great event.' : 'Sign in to manage your events.'}
          </p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            {signup && (
              <>
                <Field
                  label="Organization name"
                  name="name"
                  value={form.name}
                  onChange={change}
                  placeholder="Your organization"
                  required
                />
                <Field
                  label="Phone number"
                  name="phone"
                  value={form.phone}
                  onChange={change}
                  placeholder="+1 (555) 000-0000"
                  required
                />
                <Field
                  label="Description (optional)"
                  name="description"
                  value={form.description}
                  onChange={change}
                  placeholder="What kind of events do you organize?"
                />
              </>
            )}
            <Field
              label="Email address"
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              placeholder="you@organization.com"
              required
            />
            <Field
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={change}
              placeholder={signup ? 'At least 8 characters' : 'Enter your password'}
              required
              minLength={8}
            />
            {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <button
              disabled={busy}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-indigo-600 font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}{' '}
              <ArrowRight size={17} />
            </button>
          </form>
          <p className="mt-7 text-center text-sm text-slate-500">
            {signup ? 'Already have an account?' : 'New to Gather?'}{' '}
            <Link
              className="font-bold text-indigo-600 hover:underline"
              to={signup ? '/login' : '/signup'}
            >
              {signup ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      <input
        {...props}
        className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
      />
    </label>
  );
}
