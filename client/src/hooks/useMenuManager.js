import { useEffect, useState } from 'react';
import { api } from '../api';

const EMPTY = { name: '', category: '', description: '', price: '', old_price: '', image: null, available: true };

// Shrink photo in the browser before upload (max 600px, JPEG) so the menu loads fast
export function resizeImage(file, max = 600) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => reject(new Error('Photo load nahi hui'));
    img.src = URL.createObjectURL(file);
  });
}

// Shared with the new design (next/manage/MenuManager.jsx)
export function useMenuManager() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState('');
  const [uploading, setUploading] = useState(false);

  const load = () => api.menu(true).then(setItems);
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: k === 'available' ? e.target.checked : e.target.value }));
  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const pickImage = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await api.uploadImage(await resizeImage(file));
      setForm(f => ({ ...f, image: url }));
    } catch (err) {
      setMsg(err.message);
    } finally {
      setUploading(false);
    }
  };

  // returns true when saved
  const save = async (e) => {
    e?.preventDefault();
    try {
      if (editId) await api.updateMenuItem(editId, form);
      else await api.addMenuItem(form);
      setMsg(editId ? 'Item update ho gaya ✅' : 'Item add ho gaya ✅');
      setForm(EMPTY);
      setEditId(null);
      load();
      return true;
    } catch (err) {
      setMsg(err.message);
      return false;
    }
  };

  const edit = (item) => {
    setEditId(item.id);
    setForm({
      name: item.name, category: item.category, description: item.description || '',
      price: item.price, old_price: item.old_price || '', image: item.image, available: !!item.available,
    });
    setMsg('');
    // On mobile the form sits above the list, bring it into view
    document.querySelector('.menu-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  // ask = false when the new design already asked in its own dialog
  const remove = async (item, ask = true) => {
    if (ask && !confirm(`"${item.name}" delete karein?`)) return;
    const r = await api.deleteMenuItem(item.id);
    setMsg(r.hidden ? 'Purane orders mein use hua hai, isliye hide kar diya' : 'Delete ho gaya');
    load();
  };

  const categories = [...new Set(items.map(i => i.category))];
  const startAdd = () => { setEditId(null); setForm(EMPTY); setMsg(''); };
  return { items, form, setForm, editId, setEditId, msg, setMsg, uploading, set, setField, pickImage, save, edit, remove, categories, startAdd };
}
