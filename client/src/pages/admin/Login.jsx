import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, auth } from '../../api';

// Shared with the new design's login page (next/manage/Login.jsx)
export function useLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { token, username: name } = await api.login(username, password);
      auth.save(token, name);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return { username, setUsername, password, setPassword, error, busy, submit };
}

export default function Login() {
  const { username, setUsername, password, setPassword, error, submit } = useLogin();

  return (
    <form className="login-box" onSubmit={submit}>
      <h2>🔐 Admin Login</h2>
      <input placeholder="Email or username" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} autoFocus />
      <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
      {error && <p className="error">{error}</p>}
      <button className="primary" type="submit">Login</button>
    </form>
  );
}
