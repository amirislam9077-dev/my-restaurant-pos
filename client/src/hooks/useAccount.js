import { useEffect, useState } from 'react';
import { api } from '../api';

// Login email + password for the admin (used for the POS login and to open Reports)
// Shared with the new design (next/manage/Account.jsx)
export function useAccount() {
  const [me, setMe] = useState(null);
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.me().then(m => { setMe(m); setEmail(m.email || ''); }).catch(e => setError(e.message));
  }, []);

  const save = async (e) => {
    e?.preventDefault();
    setMsg(''); setError('');
    if (newPassword && newPassword !== confirm) return setError('New passwords do not match');
    try {
      await api.updateAccount({ currentPassword, email, newPassword: newPassword || undefined });
      setMsg(newPassword ? '✅ Email and password saved' : '✅ Email saved');
      setCurrentPassword(''); setNewPassword(''); setConfirm('');
    } catch (err) {
      setError(err.message);
    }
  };
  return { me, email, setEmail, currentPassword, setCurrentPassword, newPassword, setNewPassword, confirm, setConfirm, msg, error, save };
}
