import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api } from '../api';
import { newestOrderId } from '../orderTypes';

const today = () => new Date().toLocaleDateString('en-CA');
const time = (d) => new Date(d).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true });

// Data of the Online orders page (next/pos/OnlineOrders.jsx)
export function useOnlineOrders() {
  const { orders, setStatus } = useOutletContext();
  const list = orders.filter(o => o.order_type === 'online');
  const newestId = newestOrderId(list);

  // Today's paid online orders; reloaded whenever an active order leaves the list (e.g. marked paid)
  const [done, setDone] = useState(null);
  const activeKey = list.map(o => o.id).join(',');
  useEffect(() => {
    const day = today();
    api.reportOrders(day, day, 'online').then(r => setDone(r.orders)).catch(() => setDone([]));
  }, [activeKey]);

  const doneTotal = (done || []).reduce((a, o) => a + o.total, 0);
  const pendingTotal = list.reduce((a, o) => a + o.total, 0);
  return { list, newestId, setStatus, done, doneTotal, pendingTotal };
}
