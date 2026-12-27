import { useEffect, useState } from 'react';
import { api } from '../api';

const EMPTY = { name: '', phone: '', active: true };

// Shared with the new design (next/manage/Waiters.jsx)
export function useWaiters() {
  const [waiters, setWaiters] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => api.waiters(true).then(setWaiters);
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: k === 'active' ? e.target.checked : e.target.value }));
  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // returns true when saved
  const save = async (e) => {
    e?.preventDefault();
    try {
      if (editId) await api.updateWaiter(editId, form);
      else await api.addWaiter(form);
      setMsg(editId ? 'Waiter update ho gaya ✅' : 'Waiter add ho gaya ✅');
      setForm(EMPTY);
      setEditId(null);
      load();
      return true;
    } catch (err) {
      setMsg(err.message);
      return false;
    }
  };

  const edit = (w) => {
    setEditId(w.id);
    setForm({ name: w.name, phone: w.phone || '', active: !!w.active });
    setMsg('');
    document.querySelector('.waiter-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  // ask = false when the new design already asked in its own dialog
  const remove = async (w, ask = true) => {
    if (ask && !confirm(`"${w.name}" ko hatayein?`)) return;
    const r = await api.deleteWaiter(w.id);
    setMsg(r.hidden ? 'Is waiter ke purane orders hain, isliye inactive kar diya' : 'Waiter hata diya');
    load();
  };
  const startAdd = () => { setEditId(null); setForm(EMPTY); setMsg(''); };
  return { waiters, form, setForm, editId, setEditId, msg, setMsg, set, setField, save, edit, remove, startAdd };
}
