import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { cartToItems } from './MenuPicker';

// Everything the admin "new order" box does, shared by the old OrderComposer and the new design's composer
// (next/pos/OrderComposer.jsx), so both save exactly the same order.
// type = dine_in (needs tableId, waiter) | takeaway | phone
// reorderFrom = an earlier order to add more to (new object each click): same table/waiter/customer,
//   empty cart, old items shown for reference only, so the new order and its print hold only new items

const EMPTY = { customer_name: '', customer_phone: '', customer_email: '', address: '', note: '' };
// Walk-in counter customers usually don't give a name: the box stays empty (so a name can be typed straight away)
// and a takeaway order saved without one gets this name
export const CASH_CUSTOMER = 'Cash Customer';
const emptyForm = () => EMPTY;
const defaultName = (type) => (type === 'takeaway' ? CASH_CUSTOMER : '');
export const NEW_WAITER = '__new__';
const isPhone = () => window.matchMedia('(max-width: 640px)').matches;

export default function useOrderComposer({ type, tableId, defaultWaiterId, reorderFrom, onSaved }) {
  const navigate = useNavigate();
  const [menu, setMenu] = useState([]);
  const [waiters, setWaiters] = useState([]);
  const [waiterId, setWaiterId] = useState('');
  const [addingWaiter, setAddingWaiter] = useState(false);
  const [newWaiter, setNewWaiter] = useState('');
  const [cart, setCart] = useState({});
  const [form, setForm] = useState(() => emptyForm(type));
  const [msg, setMsg] = useState('');
  const [reference, setReference] = useState(null);
  const [saved, setSaved] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  // True while an order is being saved: blocks double clicks that would create duplicate orders
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false); // set synchronously, so even clicks in the same instant are blocked
  // Counter takeaway: pay on the spot (no pending orders)
  const [payOpen, setPayOpen] = useState(false);
  const [received, setReceived] = useState('');
  const [paidOrder, setPaidOrder] = useState(null);
  const savedId = saved?.id;
  const isDineIn = type === 'dine_in';
  const isCounter = type === 'takeaway';

  useEffect(() => {
    api.menu().then(setMenu);
    if (isDineIn) api.waiters().then(setWaiters);
  }, [isDineIn]);

  // Quick-add a waiter without leaving the order screen; the new one gets selected
  const addWaiter = async () => {
    const name = newWaiter.trim();
    if (!name) return;
    try {
      const { id } = await api.addWaiter({ name });
      setWaiters(await api.waiters());
      setWaiterId(String(id));
      setNewWaiter('');
      setAddingWaiter(false);
      setMsg('');
    } catch (e) {
      setMsg(e.message);
    }
  };

  // Fresh cart when switching tab or table; keep the table's current waiter
  useEffect(() => {
    setCart({});
    setForm(emptyForm(type));
    setMsg('');
    setReference(null);
    setSaved(null);
    setWaiterId(defaultWaiterId ? String(defaultWaiterId) : '');
  }, [type, tableId]);

  // Reorder: start an add-on order for the same table / customer.
  // Declared after the reset effect so it wins when the table changes in the same click.
  useEffect(() => {
    if (!reorderFrom) return;
    const o = reorderFrom;
    setCart({});
    setReference(o);
    setForm({
      ...emptyForm(type),
      customer_name: o.customer_name === CASH_CUSTOMER ? '' : o.customer_name || '',
      customer_phone: o.customer_phone || '',
      customer_email: o.customer_email || '',
      address: o.address || '',
    });
    if (o.waiter_id) setWaiterId(String(o.waiter_id));
    setMsg('');
    setSaved(null);
    document.getElementById('composer')?.scrollIntoView({ behavior: 'smooth' });
  }, [reorderFrom]);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const printOrder = (id, mode) => navigate(`/bill/order/${id}?print=${mode}&auto=1`);
  const print = (mode) => printOrder(savedId, mode);

  // Details that must be filled before saving; on phones the details sheet opens to fill them
  const missingDetails = () => {
    if (isDineIn && waiters.length && !waiterId) return '⚠️ Pehle waiter select karein';
    if (type === 'phone' && (!form.customer_name.trim() || !form.customer_phone.trim())) return '⚠️ Customer ka naam aur phone likhein';
    return '';
  };

  // andPrint: save, then go straight to the Kitchen + Customer print
  // payNow: counter takeaway, saved as paid with the cash received (paidAmount, or the "received" box when not given)
  // Returns { created } or { error } (the error is also put in msg)
  const save = async (andPrint = false, payNow = false, paidAmount) => {
    if (savingRef.current) return { busy: true };
    const missing = missingDetails();
    if (missing) {
      setMsg(missing);
      if (isPhone()) setSheetOpen(true);
      return { error: missing };
    }
    savingRef.current = true;
    setSaving(true);
    try {
      const paid = paidAmount !== undefined ? paidAmount : received === '' ? undefined : Number(received);
      const created = await api.placeOrder({
        order_type: type,
        table_id: tableId,
        waiter_id: isDineIn && waiterId ? Number(waiterId) : undefined,
        from_admin: true,
        ...form,
        customer_name: form.customer_name.trim() || defaultName(type),
        items: cartToItems(cart),
        ...(payNow ? { pay_now: true, paid_amount: paid } : {}),
      });
      setCart({});
      setForm(emptyForm(type));
      setMsg('');
      setReference(null);
      // Remember what this order contained, so the print box can show exactly what will print
      const lines = menu.filter(m => cart[m.id]).map(m => `${m.name} × ${cart[m.id]}`);
      setSheetOpen(false);
      onSaved?.();
      if (payNow) {
        setPaidOrder({ ...created, lines, change: (created.paid_amount ?? created.total) - created.total });
        return { created };
      }
      setSaved({ ...created, lines });
      if (andPrint) navigate(`/bill/order/${created.id}?print=both&auto=1`);
      return { created };
    } catch (e) {
      setSaved(null);
      setMsg(e.message);
      return { error: e.message };
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const itemCount = Object.values(cart).reduce((a, q) => a + q, 0);
  const cartTotal = menu.reduce((t, m) => t + (cart[m.id] || 0) * m.price, 0);
  const cartLines = menu.filter(m => cart[m.id]).map(m => `${m.name} × ${cart[m.id]}`);
  const receivedNum = received === '' ? cartTotal : Number(received);
  const changeDue = receivedNum - cartTotal;
  const quickCash = [...new Set([cartTotal, Math.ceil(cartTotal / 100) * 100, 500, 1000, 2000, 5000])]
    .filter(v => v >= cartTotal).sort((a, b) => a - b).slice(0, 5);
  // Returns false when details are missing (the box does not open)
  const openPay = () => {
    const missing = missingDetails();
    if (missing) { setMsg(missing); if (isPhone()) setSheetOpen(true); return false; }
    setReceived('');
    setMsg('');
    setSheetOpen(false);
    setPayOpen(true);
    return true;
  };
  const closePay = () => { setPayOpen(false); setPaidOrder(null); setMsg(''); };

  const detailsLabel = isDineIn
    ? (waiters.find(w => String(w.id) === waiterId)?.name || 'Waiter')
    : (form.customer_name.trim() || defaultName(type) || 'Customer');

  return {
    menu, waiters, waiterId, setWaiterId, addingWaiter, setAddingWaiter, newWaiter, setNewWaiter, addWaiter,
    cart, setCart, form, set, msg, setMsg, reference, setReference, saved, setSaved, savedId,
    sheetOpen, setSheetOpen, saving, payOpen, setPayOpen, received, setReceived, paidOrder,
    isDineIn, isCounter, printOrder, print, save, itemCount, cartTotal, cartLines, receivedNum, changeDue, quickCash,
    openPay, closePay, detailsLabel,
  };
}
