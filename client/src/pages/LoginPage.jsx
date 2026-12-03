import AuthPanel from '../components/AuthPanel.jsx';
import { useApp } from '../App.jsx';
import { PageHeading } from '../components/Catalog.jsx';
import { authApi } from '../lib/api.js';

export function LoginPage() {
  const { user, setUser, navigate, sessionChecked } = useApp();
  async function login(data) { const result = await authApi.login(data); setUser(result.user); navigate('/library'); }
  async function register(data) { const result = await authApi.register(data); setUser(result.user); navigate('/library'); }
  return <main className="page-wrap auth-page"><PageHeading kicker="MEMBER ACCESS" title={user ? 'Welcome back.' : 'Return to your story.'} description="Sign in to save your place, follow series and access your membership."/><div className="auth-layout"><div className="auth-art"><img src="/assets/images/death-scan-cover.jpg" alt=""/><div><span className="eyebrow">THE ARCHIVE REMEMBERS</span><h2>Every story<br/>leaves a mark.</h2></div></div><AuthPanel user={user} checkingSession={!sessionChecked} onLogin={login} onRegister={register} onLogout={async () => { await authApi.logout(); setUser(null); }}/></div></main>;
}
