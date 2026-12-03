import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from './lib/api.js';
import { BrowsePage } from './pages/BrowsePage.jsx';
import { LibraryPage } from './pages/LibraryPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { ReaderPage } from './pages/ReaderPage.jsx';
import { SeriesPage } from './pages/SeriesPage.jsx';
import { AdminPage } from './pages/AdminPage.jsx';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

function usePath() {
  const [path, setPath] = useState(window.location.pathname + window.location.search);
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname + window.location.search);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  return [path, (to) => { window.history.pushState({}, '', to); setPath(to); window.scrollTo(0, 0); }];
}

export function Link({ to, className = '', children, ...props }) {
  const { navigate } = useApp();
  return <a href={to} className={className} onClick={(event) => { if (!event.metaKey && !event.ctrlKey && event.button === 0) { event.preventDefault(); navigate(to); } }} {...props}>{children}</a>;
}

function Header() {
  const { user, logout } = useApp();
  return <header className="topbar"><Link to="/" className="brand"><img src="/assets/brand/death-scan-mark.svg" alt=""/><span>DEATH <b>SCAN</b></span></Link><nav><Link to="/">Discover</Link>{user && <Link to="/library">My library</Link>}{user?.role === 'ADMIN' && <Link to="/admin">Studio</Link>}</nav><div className="top-actions">{user ? <><span className="user-chip">{user.displayName || user.email}</span><button className="button button-quiet" onClick={logout}>Sign out</button></> : <Link to="/login" className="button button-small">Sign in</Link>}</div></header>;
}

export default function App() {
  const [path, navigate] = usePath();
  const [user, setUser] = useState(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  useEffect(() => { authApi.currentUser().then(setUser).catch(() => {}).finally(() => setSessionChecked(true)); }, []);
  const value = useMemo(() => ({ user, setUser, navigate, sessionChecked, logout: async () => { await authApi.logout(); setUser(null); navigate('/'); } }), [user, navigate, sessionChecked]);
  const pathname = path.split('?')[0];
  const seriesMatch = pathname.match(/^\/series\/([^/]+)$/);
  const readerMatch = pathname.match(/^\/read\/([^/]+)$/);
  let page = <BrowsePage />;
  if (pathname === '/login') page = <LoginPage />;
  else if (pathname === '/library') page = <LibraryPage />;
  else if (pathname === '/admin') page = <AdminPage />;
  else if (seriesMatch) page = <SeriesPage slug={decodeURIComponent(seriesMatch[1])} />;
  else if (readerMatch) page = <ReaderPage chapterId={decodeURIComponent(readerMatch[1])} />;
  else if (pathname !== '/') page = <div className="page-wrap empty-state"><span className="eyebrow">404 / LOST IN THE FOG</span><h1>Nothing here.</h1><Link className="button" to="/">Back to discovery</Link></div>;
  return <AppContext.Provider value={value}><div className="app-shell"><Header />{page}<footer className="footer"><span>DEATH SCAN · STORIES AFTER DARK</span><span>Independent reading archive</span></footer></div></AppContext.Provider>;
}
