import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api } from '../api';
import { rs } from '../lib/reports';

export const CATEGORIES = ['Groceries', 'Salary', 'Rent', 'Electricity / Gas / Water', 'Maintenance', 'Packing', 'Other'];
const today = () => new Date().toLocaleDateString('en-CA');
const EMPTY = { expense_date: today(), category: '', description: '', amount: '' };

// Shared with the new design (next/reports/Expenses.jsx)
export function useExpenses() {
  const { report, from, to, reload } = useOutletContext();
  const [list, setList] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => api.expenses(from, to).then(setList);
  useEffect(() => { load(); }, [from, to]);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // returns true when saved
  const save = async (e) => {
    e?.preventDefault();
    try {
      if (editId) await api.updateExpense(editId, form);
      else await api.addExpense(form);
      setMsg(editId ? 'Expense updated ✅' : 'Expense added ✅');
      setForm({ ...EMPTY, expense_date: form.expense_date });
      setEditId(null);
      load();
      reload();
      return true;
    } catch (err) {
      setMsg(err.message);
      return false;
    }
  };

  const edit = (x) => {
    setEditId(x.id);
    setForm({ expense_date: x.expense_date, category: x.category, description: x.description || '', amount: x.amount });
    setMsg('');
    document.querySelector('.exp-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  // ask = false when the new design already asked in its own dialog
  const remove = async (x, ask = true) => {
    if (ask && !confirm(`${x.category} · ${rs(x.amount)} delete this expense?`)) return;
    await api.deleteExpense(x.id);
    load();
    reload();
  };

  const total = report.summary.expenses;
  const cats = report.expenseByCategory;
  const cancelEdit = () => { setEditId(null); setForm(EMPTY); setMsg(''); };
  return { report, list, form, setForm, editId, setEditId, msg, setMsg, set, setField, save, edit, remove, total, cats, cancelEdit };
}
