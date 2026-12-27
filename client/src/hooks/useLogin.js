import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, auth } from '../api';

// Logic of the POS login page (next/manage/Login.jsx)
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
