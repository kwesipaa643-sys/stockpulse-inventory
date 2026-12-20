import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { isConfigured } from '../lib/supabaseClient.js';
import { friendlyError } from '../lib/format.js';
import Logo from '../components/Logo.jsx';
import SetupNotice from '../components/SetupNotice.jsx';

export default function Login() {
  const { session, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('signin');
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  if (session) return <Navigate to="/" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError(''); setInfo('');

    if (mode === 'signup') {
      if (!form.fullName.trim()) {
        setError('Please enter your full name.');
        setBusy(false);
        return;
      }
      if (form.password.length < 6) {
        setError('Password must be at least 6 characters.');
        setBusy(false);
        return;
      }
    }

    const email = form.email.trim();
    if (mode === 'signin') {
      const { error } = await signIn(email, form.password);
      if (error) setError(friendlyError(error));
      else navigate('/');
    } else {
      const { data, error } = await signUp(email, form.password, form.fullName);
      if (error) {
        setError(friendlyError(error));
      } else if (Array.isArray(data?.user?.identities) && data.user.identities.length === 0) {
        setError('An account with this email already exists.');
      } else if (!data.session) setInfo('Account created. Check your email to confirm it, then sign in.');
      else navigate('/');
    }
    setBusy(false);
  }

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="hidden flex-col justify-between bg-ink p-12 text-white md:flex">
        <Logo className="text-white" />
        <div>
          <h1 className="max-w-md text-4xl font-bold leading-tight">
            Every unit in, every unit out, written down for good.
          </h1>
          <p className="mt-4 max-w-sm text-white/70">
            Stock levels update live, and the ledger behind them can never be edited.
          </p>
        </div>
        <p className="text-sm text-white/50">Agile Methodology course project</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Logo className="mb-8 md:hidden" />
          {!isConfigured && <SetupNotice />}
          <h2 className="text-2xl font-bold">{mode === 'signin' ? 'Sign in' : 'Create your account'}</h2>
          <p className="mb-6 mt-1 text-sm text-ink-mute">
            {mode === 'signin' ? 'Welcome back.' : 'The first account created becomes the administrator.'}
          </p>

          <form onSubmit={submit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="label" htmlFor="name">Full name</label>
                <input id="name" className="field" required value={form.fullName} onChange={set('fullName')} autoComplete="name" />
              </div>
            )}
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" className="field" required value={form.email} onChange={set('email')} autoComplete="email" />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input id="password" type="password" minLength={6} className="field" required value={form.password} onChange={set('password')} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} />
              {mode === 'signup' && (
                <p className="mt-1 text-xs text-ink-mute">Use at least 6 characters.</p>
              )}
            </div>

            {error && <p className="rounded-md bg-brick-tint px-3 py-2 text-sm text-brick" role="alert">{error}</p>}
            {info && <p className="rounded-md bg-moss-tint px-3 py-2 text-sm text-moss">{info}</p>}

            <button className="btn-primary w-full" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <button
            className="mt-5 text-sm text-pulse-dark underline underline-offset-2"
            onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setInfo(''); }}
          >
            {mode === 'signin' ? 'New here? Create an account' : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}
