import { useEffect, useState, useCallback, Suspense } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';

import { api, auth } from '../../api';
import { orderCode, paidNotServed } from '../../orderTypes';
import PosFrame from '../PosFrame.jsx';
import PaymentDialog from '../pos/PaymentDialog.jsx';
import TodaySale from '../pos/TodaySale.jsx';

// The POS (admin = the site's home page): loads tables + active orders every 5s and shares them with every POS page,
// owns the payment box (cash received + change) and Today Sale. The frame is the Kasirku sidebar + header.
export default function AdminLayout() {
  const navigate = useNavigate();
  const [tables, setTables] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      const [t, o] = await Promise.all([api.tables(), api.orders()]);
      setTables(t);
      setOrders(o);
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    reload();
    const timer = setInterval(reload, 5000);
    return () => clearInterval(timer);
  }, [reload]);

  // Marking paid always goes through the payment box (cash received + change)
  const [payFor, setPayFor] = useState(null);
  const [todayOpen, setTodayOpen] = useState(false);

  const payTable = (tableId) => {
    const list = orders
      .filter(o => o.table_id === tableId && (o.status === 'accepted' || o.status === 'served'))
      .sort((a, b) => a.id - b.id);
    if (!list.length) return;
    setPayFor({ kind: 'table', tableId, list, total: list.reduce((s, o) => s + o.total, 0) });
  };

  const setStatus = async (id, status) => {
    // a paid counter takeaway handed over: only served_at changes
    if (status === 'handover') { await api.markServed(id); return reload(); }
    if (status === 'paid') {
      const order = orders.find(o => o.id === id);
      // Dine-in: the customer pays the whole table at once (first order + all reorders)
      if (order?.order_type === 'dine_in' && order.table_id) return payTable(order.table_id);
      if (order) return setPayFor({ kind: 'order', order });
    }
    await api.setStatus(id, status);
    reload();
  };

  const printBill = (path) => { setPayFor(null); navigate(path); };

  const payModal = payFor && (payFor.kind === 'order' ? (
    <PaymentDialog
      title={`Order ${orderCode(payFor.order)}`}
      subtitle={payFor.order.items.map(i => `${i.name} × ${i.qty}`).join(', ')}
      customer={payFor.order.customer_name || undefined}
      total={payFor.order.total}
      onConfirm={async (amount) => { await api.setStatus(payFor.order.id, 'paid', amount); reload(); }}
      onClose={() => setPayFor(null)}
      done={{ label: '🧾 Print Customer Bill', onClick: () => printBill(`/bill/order/${payFor.order.id}?print=bill&auto=1`) }}
    />
  ) : (
    <PaymentDialog
      title={`Table ${payFor.tableId}`}
      subtitle={`${payFor.list.length} order${payFor.list.length > 1 ? 's' : ''}: ${payFor.list.map(orderCode).join(', ')}`}
      breakdown={payFor.list.map((o, i) => [
        i === 0 ? `Order ${orderCode(o)} (pehla order)` : `Reorder ${orderCode(o)}`,
        o.total,
      ])}
      total={payFor.total}
      onConfirm={async (amount) => { await api.closeTable(payFor.tableId, amount); reload(); }}
      onClose={() => setPayFor(null)}
      done={{ label: '🧾 Print Table Bill', onClick: () => printBill(`/bill/orders/${payFor.list.map(o => o.id).join(',')}?print=bill&auto=1`) }}
    />
  ));

  const logout = () => {
    auth.logout();
    navigate('/login');
  };

  // sidebar numbers: active orders per type, whether any is new, and paid takeaways still to hand over
  const counts = Object.fromEntries(['dine_in', 'takeaway', 'phone', 'online'].map(t => {
    const list = orders.filter(o => o.order_type === t);
    return [t, { n: list.length, fresh: list.some(o => o.status === 'pending'), serve: list.filter(paidNotServed).length }];
  }));

  return (
    <PosFrame counts={counts} onTodaySale={() => setTodayOpen(true)} user={auth.user()} onLogout={logout} error={error}>
      <Suspense fallback={null}>
        <Outlet context={{ tables, orders, reload, setStatus, payTable }} />
      </Suspense>
      {payModal}
      <TodaySale open={todayOpen} onClose={() => setTodayOpen(false)} />
    </PosFrame>
  );
}
