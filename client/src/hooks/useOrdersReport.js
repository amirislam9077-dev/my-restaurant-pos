import { useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { ORDER_TYPES } from '../orderTypes';

const TYPES = [['', 'All'], ...Object.entries(ORDER_TYPES).map(([k, t]) => [k, `${t.icon} ${t.label}`])];
const time = (d) => new Date(d).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

// Detail of one order type (Dine-In, Takeaway...): KPIs, daily chart, top items, every paid order
// Data shared with the new design (next/reports/OrdersReport.jsx)
export function useOrdersReport() {
  const { report, from, to } = useOutletContext();
  const [params, setParams] = useSearchParams();
  const type = params.get('type') || '';
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null);
  const [trends, setTrends] = useState(null);
  // Orders not paid yet (e.g. a new website order) - sales figures above only count paid orders
  const [pending, setPending] = useState([]);

  useEffect(() => {
    setData(null);
    setTrends(null);
    api.reportOrders(from, to, type).then(setData).catch(e => setError(e.message));
    api.trends(from, to, 'all', type).then(setTrends).catch(e => setError(e.message));
    api.orders().then(list => setPending(list.filter(o => !type || o.order_type === type))).catch(() => setPending([]));
  }, [from, to, type]);

  const pickType = (t) => {
    const next = new URLSearchParams(params);
    if (t) next.set('type', t); else next.delete('type');
    setParams(next, { replace: true });
    setOpen(null);
  };

  const orders = data?.orders || [];
  const sales = orders.reduce((s, o) => s + o.total, 0);
  const itemsSold = orders.reduce((s, o) => s + o.items.reduce((a, i) => a + i.qty, 0), 0);
  const daily = report.daily.map(d => {
    const list = orders.filter(o => o.day === d.day);
    return { day: d.day, orders: list.length, sales: list.reduce((s, o) => s + o.total, 0) };
  });
  // Sale per order type, for the Daily summary when "All" is selected
  const byType = Object.keys(ORDER_TYPES).map(t => {
    const list = orders.filter(o => o.order_type === t);
    return { type: t, orders: list.length, sales: list.reduce((s, o) => s + o.total, 0) };
  });
  const items = Object.values(orders.flatMap(o => o.items).reduce((acc, i) => {
    acc[i.name] = acc[i.name] || { name: i.name, qty: 0, revenue: 0 };
    acc[i.name].qty += i.qty;
    acc[i.name].revenue += i.qty * i.price;
    return acc;
  }, {})).sort((a, b) => b.revenue - a.revenue);
  // Waiters are only picked for dine-in orders
  const showWaiter = !type || type === 'dine_in';
  const cols = 6 + (type ? 0 : 1) + (showWaiter ? 1 : 0);
  const label = type ? `${ORDER_TYPES[type].icon} ${ORDER_TYPES[type].label}` : 'All orders';
  return { report, type, data, error, open, setOpen, trends, pending, pickType, orders, sales, itemsSold, daily, byType, items, showWaiter, cols, label };
}
