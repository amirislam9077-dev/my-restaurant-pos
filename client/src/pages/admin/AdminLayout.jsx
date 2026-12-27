import { useEffect, useState, useCallback, lazy, Suspense } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { api, auth } from '../../api';
import PaymentModal from '../../components/PaymentModal';
import TodaySale from '../../components/TodaySale';
import { orderCode, paidNotServed } from '../../orderTypes';
import { isNewDesign, canNewDesign, setNewDesign } from '../../next/design.js';

// New design: the Kasirku frame (loaded only when the switch is on)
const PosFrame = lazy(() => import('../../next/PosFrame.jsx'));
const NxPaymentDialog = lazy(() => import('../../next/pos/PaymentDialog.jsx'));
const NxTodaySale = lazy(() => import('../../next/pos/TodaySale.jsx'));
// POS pages already in the new design (no .legacy-zone around them); the rest keep their old look
const MOVED = ['/', '/takeaway', '/phone', '/online-orders', '/menu', '/waiters', '/qr', '/history', '/account'];

// Setup pages, opened from the header's Manage menu
const MANAGE = [
  ['/menu', '📋 Menu'],
  ['/waiters', '🧑‍🍳 Waiters'],
  ['/qr', '🔳 QR Codes'],
  ['/history', '🧾 Today'],
  ['/account', '👤 Account'],
];

// Loads tables + active orders every 5s and shares them with all admin pages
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

  const payTable = (tableId) => {
    const list = orders
      .filter(o => o.table_id === tableId && (o.status === 'accepted' || o.status === 'served'))
      .sort((a, b) => a.id - b.id);
    if (!list.length) return;
    setPayFor({ kind: 'table', tableId, list, total: list.reduce((s, o) => s + o.total, 0) });
  };

  const printBill = (path) => { setPayFor(null); navigate(path); };

  const PayBox = isNewDesign() ? NxPaymentDialog : PaymentModal;
  const payModal = payFor && (payFor.kind === 'order' ? (
    <PayBox
      title={`Order ${orderCode(payFor.order)}`}
      subtitle={payFor.order.items.map(i => `${i.name} × ${i.qty}`).join(', ')}
      customer={payFor.order.customer_name || undefined}
      total={payFor.order.total}
      onConfirm={async (amount) => { await api.setStatus(payFor.order.id, 'paid', amount); reload(); }}
      onClose={() => setPayFor(null)}
      done={{ label: '🧾 Print Customer Bill', onClick: () => printBill(`/bill/order/${payFor.order.id}?print=bill&auto=1`) }}
    />
  ) : (
    <PayBox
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

  const count = (type) => orders.filter(o => o.order_type === type).length;
  const newCount = (type) => orders.filter(o => o.order_type === type && o.status === 'pending').length;
  const tab = (to, label, type) => (
    <NavLink to={to} end className="tab">
      {label}
      {type && count(type) > 0 && <span className={`count ${newCount(type) ? 'new' : ''}`}>{count(type)}</span>}
    </NavLink>
  );

  const logout = () => {
    auth.logout();
    navigate('/login');
  };

  const { pathname } = useLocation();
  const [manageOpen, setManageOpen] = useState(false);
  const [todayOpen, setTodayOpen] = useState(false);

  // New design: same data, payment box and Today Sale; the frame (sidebar + header) replaces the old header and tabs
  if (isNewDesign()) {
    const counts = Object.fromEntries(['dine_in', 'takeaway', 'phone', 'online'].map(t => [t, { n: count(t), fresh: newCount(t) > 0, serve: orders.filter(o => o.order_type === t && paidNotServed(o)).length }]));
    return (
      <Suspense fallback={null}>
        <PosFrame counts={counts} onTodaySale={() => setTodayOpen(true)} user={auth.user()} onLogout={logout} error={error} legacy={!MOVED.includes(pathname)}>
          <Suspense fallback={null}>
            <Outlet context={{ tables, orders, reload, setStatus, payTable }} />
            {payModal}
          </Suspense>
          <Suspense fallback={null}>
            <NxTodaySale open={todayOpen} onClose={() => setTodayOpen(false)} />
          </Suspense>
        </PosFrame>
      </Suspense>
    );
  }

  // Admin is the site's home page (localhost:5173/)
  return (
    <>
      <header className="topbar no-print">
        <Link to="/" className="brand">🍽️ My Restaurant</Link>
        <nav className="admin-user">
          {/* Setup pages live in a header menu so the tabs below are only for taking orders */}
          <div className={`manage-menu ${manageOpen ? 'open' : ''}`}>
            <button className={`manage-btn ${MANAGE.some(([to]) => to === pathname) ? 'active' : ''}`} onClick={() => setManageOpen(o => !o)}>
              ⚙️<span className="hdr-label"> Manage</span> ▾
            </button>
            {manageOpen && (
              <>
                <div className="manage-backdrop" onClick={() => setManageOpen(false)} />
                <div className="manage-list">
                  {MANAGE.map(([to, label]) => (
                    <NavLink key={to} to={to} end onClick={() => setManageOpen(false)}>{label}</NavLink>
                  ))}
                </div>
              </>
            )}
          </div>
          <Link to="/admin" className="reports-link">📊<span className="hdr-label"> Reports</span></Link>
          {canNewDesign() && <button className="link" onClick={() => setNewDesign(true)} title="Switch to the new design">✨<span className="hdr-label"> New design</span></button>}
          <span className="hdr-user">👤<span className="hdr-label"> {auth.user()}</span></span>
          <button className="link" onClick={logout}>Logout</button>
        </nav>
      </header>
      <main className="container">
        <div className="admin-head no-print">
          <nav className="tabs">
            {tab('/', '🍽️ Dine-In', 'dine_in')}
            {tab('/takeaway', '🥡 Takeaway', 'takeaway')}
            {tab('/phone', '📞 Phone', 'phone')}
            {tab('/online-orders', '🌐 Online', 'online')}
          </nav>
          <button className="today-sale-btn" onClick={() => setTodayOpen(true)}>💰 Today Sale</button>
          {/* On a Manage page, show which one and an easy way back to orders */}
          {MANAGE.some(([to]) => to === pathname) && (
            <div className="manage-crumb">
              <b>{MANAGE.find(([to]) => to === pathname)[1]}</b>
            </div>
          )}
        </div>
        {error && <p className="error no-print">{error}</p>}
        <Outlet context={{ tables, orders, reload, setStatus, payTable }} />
        {payModal}
        {todayOpen && <TodaySale onClose={() => setTodayOpen(false)} />}
      </main>
    </>
  );
}
