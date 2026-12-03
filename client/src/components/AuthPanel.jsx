import { useState } from 'react';

function Field({ id, label, type = 'text', value, onChange, autoComplete, required = true }) {
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-stone-400">{label}</span>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required={required}
        className="w-full rounded-lg border border-white/10 bg-black/35 px-4 py-3 text-sm text-stone-100 outline-none transition placeholder:text-stone-600 focus:border-red-400/70 focus:ring-2 focus:ring-red-500/15"
      />
    </label>
  );
}

export default function AuthPanel({ user, checkingSession, onLogin, onRegister, onLogout }) {
  const [mode, setMode] = useState('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  function changeMode(nextMode) {
    setMode(nextMode);
    setError('');
    setNotice('');
    setPassword('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');

    try {
      if (mode === 'register') {
        await onRegister({ email, password, ...(displayName.trim() ? { displayName: displayName.trim() } : {}) });
        setNotice('Your account is ready. Welcome to Death Scan.');
      } else {
        await onLogin({ email, password });
        setNotice('You are signed in. Welcome back.');
      }
      setPassword('');
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await onLogout();
      setNotice('You have signed out.');
    } catch (logoutError) {
      setError(logoutError.message);
    } finally {
      setBusy(false);
    }
  }

  if (checkingSession) {
    return (
      <section className="rounded-2xl border border-white/10 bg-[#111014]/90 p-7 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8" aria-live="polite">
        <div className="mb-5 h-2 w-12 animate-pulse rounded bg-red-500/70" />
        <p className="text-sm text-stone-400">Checking your session…</p>
      </section>
    );
  }

  if (user) {
    return (
      <section className="rounded-2xl border border-white/10 bg-[#111014]/90 p-7 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-red-400">Session restored</p>
        <h2 className="font-display mt-4 text-2xl font-semibold text-white">Welcome back.</h2>
        <p className="mt-3 text-sm leading-6 text-stone-400">You are signed in as</p>
        <p className="mt-1 break-all text-sm font-medium text-stone-200">{user.displayName || user.email}</p>
        {notice && <p className="mt-5 text-sm text-emerald-300" role="status">{notice}</p>}
        {error && <p className="mt-5 text-sm text-red-300" role="alert">{error}</p>}
        <button
          className="mt-7 w-full rounded-lg border border-white/15 px-4 py-3 text-sm font-semibold text-stone-200 transition hover:border-red-400/60 hover:bg-red-950/30 disabled:cursor-wait disabled:opacity-60"
          type="button"
          onClick={handleLogout}
          disabled={busy}
        >
          {busy ? 'Signing out…' : 'Sign out'}
        </button>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#111014]/90 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-red-400">Member access</p>
        <h2 className="font-display mt-3 text-2xl font-semibold text-white">
          {mode === 'login' ? 'Return to your story.' : 'Begin your journey.'}
        </h2>
        <p className="mt-2 text-sm leading-6 text-stone-400">
          {mode === 'login' ? 'Sign in to continue where you left off.' : 'Create an account to save your reading progress.'}
        </p>
      </div>

      <div className="mb-6 grid grid-cols-2 rounded-lg border border-white/10 bg-black/25 p-1" role="tablist" aria-label="Account action">
        <button
          className={`rounded-md px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition ${mode === 'login' ? 'bg-white/10 text-white' : 'text-stone-500 hover:text-stone-200'}`}
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          onClick={() => changeMode('login')}
        >
          Sign in
        </button>
        <button
          className={`rounded-md px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition ${mode === 'register' ? 'bg-white/10 text-white' : 'text-stone-500 hover:text-stone-200'}`}
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          onClick={() => changeMode('register')}
        >
          Create account
        </button>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {mode === 'register' && (
          <Field
            id="displayName"
            label="Display name"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            autoComplete="nickname"
            required={false}
          />
        )}
        <Field
          id="email"
          label="Email address"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
        />
        <div>
          <Field
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
          {mode === 'register' && <p className="mt-2 text-xs text-stone-500">Use at least 8 characters.</p>}
        </div>

        {error && <p className="rounded-lg border border-red-500/20 bg-red-950/35 px-3 py-2.5 text-sm text-red-200" role="alert">{error}</p>}
        {notice && <p className="text-sm text-emerald-300" role="status">{notice}</p>}

        <button
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-700 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/30 transition hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-300/70 focus:ring-offset-2 focus:ring-offset-[#111014] disabled:cursor-wait disabled:opacity-60"
          type="submit"
          disabled={busy}
        >
          {busy ? 'Please wait…' : mode === 'login' ? 'Sign in to Death Scan' : 'Create your account'}
        </button>
      </form>

      <p className="mt-5 text-center text-xs leading-5 text-stone-500">
        Guest reading will be available for chapters marked free. Your account is only needed for saved progress and member features.
      </p>
    </section>
  );
}
