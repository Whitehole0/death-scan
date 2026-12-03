import { useEffect, useState } from 'react';
import AuthPanel from './components/AuthPanel.jsx';
import { authApi } from './lib/api.js';

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [apiUnavailable, setApiUnavailable] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    authApi.currentUser(controller.signal)
      .then((currentUser) => setUser(currentUser))
      .catch((error) => {
        if (error.name === 'AbortError') return;
        if (error.status !== 401) setApiUnavailable(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setCheckingSession(false);
      });

    return () => controller.abort();
  }, []);

  async function handleLogin(credentials) {
    const result = await authApi.login(credentials);
    setApiUnavailable(false);
    setUser(result.user);
  }

  async function handleRegister(details) {
    const result = await authApi.register(details);
    setApiUnavailable(false);
    setUser(result.user);
  }

  async function handleLogout() {
    await authApi.logout();
    setUser(null);
  }

  return (
    <main className="flex min-h-screen flex-col bg-[#0b0b0c] text-stone-100">
      <header className="border-b border-white/10">
        <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <a className="flex items-center gap-3" href="/" aria-label="Death Scan home">
            <img className="size-10" src="/assets/brand/death-scan-mark.svg" alt="" />
            <span className="font-display text-lg font-bold tracking-[0.16em] sm:text-xl">DEATH SCAN</span>
          </a>
          <a className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-stone-300 transition hover:border-red-400/70 hover:text-white" href="#account">
            {user ? 'Account' : 'Sign in'}
          </a>
        </nav>
      </header>

      <section id="discover" className="relative isolate flex flex-1 items-center overflow-hidden">
        <img
          className="absolute inset-y-0 right-0 h-full w-full object-cover object-[58%_center] opacity-75 md:w-[78%]"
          src="/assets/images/death-scan-cover.jpg"
          alt="A mysterious hooded figure in a fog-covered landscape"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0b0c] via-[#0b0b0c]/85 to-[#0b0b0c]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0c] via-transparent to-[#0b0b0c]/35" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16 lg:px-10 lg:py-20">
          <div className="max-w-2xl py-8 lg:py-20">
            <p className="mb-6 text-xs font-bold uppercase tracking-[0.3em] text-red-400">
              Your next chapter starts here
            </p>
            <h1 className="font-display text-5xl font-semibold leading-[1.08] tracking-wide sm:text-7xl">
              Enter the
              <br />
              <span className="text-stone-300">unknown</span><span className="text-red-500">.</span>
            </h1>
            <p className="mt-7 max-w-lg text-base leading-7 text-stone-300/80 sm:text-lg">
              Discover worlds where every story leaves a mark.
            </p>
            <div className="mt-10 flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-stone-400">
              <span className="h-px w-10 bg-red-500" aria-hidden="true" />
              Death Scan / Manhwa archive
            </div>
          </div>

          <div id="account" className="scroll-mt-8">
            {apiUnavailable && !user && (
              <p className="mb-4 rounded-lg border border-amber-300/20 bg-amber-950/40 px-4 py-3 text-sm text-amber-100" role="status">
                The backend is not responding. You can browse the page, but account actions need the API running.
              </p>
            )}
            <AuthPanel
              user={user}
              checkingSession={checkingSession}
              onLogin={handleLogin}
              onRegister={handleRegister}
              onLogout={handleLogout}
            />
          </div>
        </div>
      </section>

      <footer className="flex items-center justify-between border-t border-white/10 px-6 py-5 text-xs text-stone-500 sm:px-10">
        <span>DEATH SCAN</span>
        <a href="https://unsplash.com/photos/mysterious-figure-in-a-dark-foggy-landscape-iWPfwKCEiJI" target="_blank" rel="noreferrer" className="transition hover:text-stone-300">
          Cover photo by Mahdi Bafande
        </a>
      </footer>
    </main>
  );
}
