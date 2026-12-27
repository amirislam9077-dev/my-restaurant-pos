import { useEffect, useState } from 'react';
import { ORDER_TYPES } from '../orderTypes';
import { api } from '../api';

const today = () => new Date().toLocaleDateString('en-CA');

// "Today Sale" full-page view on the POS: today's paid sales split by order type, with every order listed
// Data of the Today Sale dialog (next/pos/TodaySale.jsx)
export function useTodaySale() {
  const [report, setReport] = useState(null);
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [pick, setPick] = useState('all'); // which type's orders are listed below
  const day = today();

  useEffect(() => {
    api.report(day, day).then(setReport).catch(e => setError(e.message));
    api.reportOrders(day, day).then(r => setOrders(r.orders)).catch(e => setError(e.message));
  }, [day]);

  const s = report?.summary;
  const byType = Object.keys(ORDER_TYPES).map(type => ({
    type, ...(report?.byType.find(t => t.type === type) || { orders: 0, sales: 0 }),
  }));
  const list = (orders || []).filter(o => pick === 'all' || o.order_type === pick);
  return { report, orders, error, pick, setPick, day, s, byType, list };
}
export const time = (d) => new Date(d).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true });
