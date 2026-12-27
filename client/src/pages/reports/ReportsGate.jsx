import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, auth } from '../../api';
import { isNewDesign } from '../../next/design.js';

// New design: Kasirku's login page (loaded only when the switch is on)
const AuthPage = lazy(() => import('../../next/manage/AuthPage.jsx'));

// Owner reports ask for email + password every time they are opened (from the POS or the website).
// Moving between report pages keeps this mounted, so it only asks again after leaving Reports or a refresh.
export default function ReportsGate({ children }) {
  const [unlocked, setUnlocked] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (unlocked) return children;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { token, username } = await api.login(email, password);
      auth.save(token, username);
      setUnlocked(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (isNewDesign()) {
    return (
      <Suspense fallback={null}>
        <AuthPage
          title="Owner Reports"
          description="Reports kholne ke liye apna email aur password likhein"
          user={email}
          setUser={setEmail}
          password={password}
          setPassword={setPassword}
          error={error}
          busy={busy}
          onSubmit={submit}
          button="Open Reports"
          busyText="Check ho raha hai…"
          back={auth.token() ? { to: '/', label: 'Back to Orders (POS)' } : undefined}
        />
      </Suspense>
    );
  }

  return (
    <div>
      <header className="topbar"><span className="brand">🍽️ My Restaurant</span></header>
      <main className="container">
        <form className="login-box" onSubmit={submit}>
          <h2>🔐 Owner Reports</h2>
          <p className="muted">Enter your email and password to open the reports.</p>
          <input type="text" placeholder="Email (or username)" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} autoFocus />
          <input type="password" placeholder="Password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
          {error && <p className="error">{error}</p>}
          <button className="primary" type="submit" disabled={busy}>{busy ? 'Checking...' : 'Open Reports'}</button>
          {auth.token() && <Link to="/" className="gate-back">← Back to Orders (POS)</Link>}
        </form>
      </main>
    </div>
  );
}
