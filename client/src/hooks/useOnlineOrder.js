import { useEffect, useState } from 'react';
import { api } from '../api';
import { orderCode } from '../orderTypes';
import { cartToItems } from './useMenuPicker';

export const DELIVERY_FEE = 150;
export const CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Hyderabad', 'Peshawar', 'Other'];
export const PAYMENTS = [
  ['Cash on Delivery', '💵'],
  ['Debit / Credit Card', '💳'],
  ['JazzCash / Easypaisa', '📱'],
];
const EMPTY = {
  customer_name: '', customer_phone: '', customer_email: '',
  street: '', area: '', city: 'Karachi', landmark: '', notes: '',
};

// Customer website order, CFC-style checkout: Home Delivery / Takeaway, address, payment
// Logic shared with the new design (next/customer/OnlineOrder.jsx)
export function useOnlineOrder() {
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState({});
  const [orderType, setOrderType] = useState('Home Delivery');
  const [payment, setPayment] = useState(PAYMENTS[0][0]);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [trackId, setTrackId] = useState(() => localStorage.getItem('online_order_id'));
  const [tracked, setTracked] = useState(null);

  useEffect(() => {
    api.menu().then(setMenu).catch(e => setMsg(e.message));
  }, []);

  useEffect(() => {
    if (!trackId) return;
    const load = () => api.track(trackId).then(setTracked).catch(() => setTracked(null));
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [trackId]);

  const set = (k) => (e) => { setForm(f => ({ ...f, [k]: e.target.value })); setMsg(''); };
  const delivery = orderType === 'Home Delivery';
  const lines = menu.filter(m => cart[m.id]);
  const subtotal = lines.reduce((s, m) => s + m.price * cart[m.id], 0);
  const fee = delivery && lines.length ? DELIVERY_FEE : 0;
  const pieces = lines.reduce((s, m) => s + cart[m.id], 0);

  const missing = () => {
    if (!form.customer_name.trim()) return 'Apna naam likhein';
    if (!/^[0-9+\-\s]{10,15}$/.test(form.customer_phone.trim())) return 'Sahi phone number likhein (03XX-XXXXXXX)';
    if (form.customer_email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email.trim())) return 'Email sahi nahi hai';
    if (delivery && (!form.street.trim() || !form.area.trim())) return 'Delivery ke liye address aur area likhein';
    return '';
  };

  const placeOrder = async (e) => {
    e?.preventDefault();
    const problem = missing();
    if (problem) return setMsg('⚠️ ' + problem);
    setBusy(true);
    setMsg('');
    const address = delivery
      ? [form.street, form.area, form.city].map(s => s.trim()).filter(Boolean).join(', ')
      : 'Takeaway - customer khud lega';
    const note = [
      orderType, payment,
      delivery ? `Delivery fee Rs ${DELIVERY_FEE}` : null,
      form.landmark.trim() && `Landmark: ${form.landmark.trim()}`,
      form.notes.trim(),
    ].filter(Boolean).join(' · ').slice(0, 255);
    try {
      const created = await api.placeOrder({
        order_type: 'online',
        customer_name: form.customer_name.trim(),
        customer_phone: form.customer_phone.trim(),
        customer_email: form.customer_email.trim(),
        address, note,
        items: cartToItems(cart),
      });
      localStorage.setItem('online_order_id', created.id);
      setTrackId(String(created.id));
      setDone({
        code: orderCode(created), name: form.customer_name.trim(), type: orderType, payment,
        total: created.total + fee, address: delivery ? address : '', phone: form.customer_phone.trim(),
        email: form.customer_email.trim(),
      });
      setCart({});
      setForm(EMPTY);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setMsg('⚠️ ' + err.message);
    } finally {
      setBusy(false);
    }
  };

  return { menu, cart, setCart, orderType, setOrderType, payment, setPayment, form, set, msg, busy, done, setDone, tracked, delivery, lines, subtotal, fee, pieces, placeOrder };
}


export const SLIDES = [
  { img: '/uploads/cfc/hero1.jpg', tag: 'NEW ARRIVAL', title: 'Zinger Stacker', red: 'Double the Crunch', text: 'Two legendary Zinger fillets stacked with crunchy slaw & special sauce' },
  { img: '/uploads/cfc/hero2.jpg', tag: 'HOT DEALS', title: 'Family Feast', red: 'Feed the Family', text: '8 pieces of original recipe chicken + 4 sides + 4 drinks' },
  { img: '/uploads/cfc/hero3.jpg', tag: 'CLASSIC TASTE', title: 'Original Recipe', red: '11 Herbs & Spices', text: "The legendary recipe that started it all — crispy, juicy, finger lickin' good" },
];
