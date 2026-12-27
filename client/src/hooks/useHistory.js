import { useEffect, useState } from 'react';
import { api } from '../api';

// Today's closed orders + sales summary
// Shared with the new design (next/manage/History.jsx)
export function useHistory() {
  const [orders, setOrders] = useState(null);
  useEffect(() => { api.orders(true).then(setOrders).catch(() => setOrders([])); }, []);
  const list = orders || [];
  const paid = list.filter(o => o.status === 'paid');
  const total = paid.reduce((s, o) => s + o.total, 0);
  return { orders, list, paid, total };
}
