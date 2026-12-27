import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';
import { cartToItems } from './useMenuPicker';

// QR table menu logic, shared with the new design (next/customer/TablePage.jsx)
export function useTablePage() {
  const { id } = useParams();
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState({});
  const [note, setNote] = useState('');
  const [orders, setOrders] = useState([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const loadOrders = useCallback(() => api.tableOrders(id).then(setOrders).catch(() => {}), [id]);

  useEffect(() => {
    api.menu().then(setMenu).catch(e => setMsg(e.message));
    loadOrders();
    const timer = setInterval(loadOrders, 5000);
    return () => clearInterval(timer);
  }, [loadOrders]);

  // returns true when the order was sent
  const placeOrder = async () => {
    if (busy) return false;
    setBusy(true);
    try {
      await api.placeOrder({ order_type: 'dine_in', table_id: Number(id), note, items: cartToItems(cart) });
      setCart({});
      setNote('');
      setMsg('Order bhej diya gaya ✅');
      loadOrders();
      return true;
    } catch (e) {
      setMsg(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const runningTotal = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
  return { id, menu, cart, setCart, note, setNote, orders, msg, setMsg, busy, placeOrder, runningTotal };
}
