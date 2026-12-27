import { useLogin } from '../../pages/admin/Login';
import AuthPage from './AuthPage.jsx';

// POS login in the new design; same login as pages/admin/Login.jsx (useLogin)
export default function Login() {
  const { username, setUsername, password, setPassword, error, busy, submit } = useLogin();
  return (
    <AuthPage
      title="Admin login"
      description="Orders (POS) kholne ke liye email ya username aur password likhein"
      user={username}
      setUser={setUsername}
      password={password}
      setPassword={setPassword}
      error={error}
      busy={busy}
      onSubmit={submit}
      button="Login"
      busyText="Login ho raha hai…"
    />
  );
}
