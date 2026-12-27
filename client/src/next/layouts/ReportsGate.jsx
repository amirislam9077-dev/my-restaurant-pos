import { useState } from 'react';

import { api, auth } from '../../api';
import AuthPage from '../manage/AuthPage.jsx';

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

  return (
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
  );
}
