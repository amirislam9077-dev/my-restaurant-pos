import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

import { auth } from './api';
import AdminLayout from './next/layouts/AdminLayout.jsx';
import ReportsGate from './next/layouts/ReportsGate.jsx';
import Login from './next/manage/Login.jsx';
import DineIn from './next/pos/DineIn.jsx';
import CounterOrders from './next/pos/CounterOrders.jsx';

// Pages opened less often load on demand (the POS order pages above load with the app)
const OnlineOrders = lazy(() => import('./next/pos/OnlineOrders.jsx'));
const BillPage = lazy(() => import('./next/pos/BillPage.jsx'));
const MenuManager = lazy(() => import('./next/manage/MenuManager.jsx'));
const Waiters = lazy(() => import('./next/manage/Waiters.jsx'));
const QrCodes = lazy(() => import('./next/manage/QrCodes.jsx'));
const History = lazy(() => import('./next/manage/History.jsx'));
const Account = lazy(() => import('./next/manage/Account.jsx'));
const TablePage = lazy(() => import('./next/customer/TablePage.jsx'));
const OnlineOrder = lazy(() => import('./next/customer/OnlineOrder.jsx'));
const ReportsLayout = lazy(() => import('./next/layouts/ReportsLayout.jsx'));
const Dashboard = lazy(() => import('./next/reports/Dashboard.jsx'));
const SalesReport = lazy(() => import('./next/reports/SalesReport.jsx'));
const OrdersReport = lazy(() => import('./next/reports/OrdersReport.jsx'));
const ScaleReport = lazy(() => import('./next/reports/ScaleReport.jsx'));
const WaiterReport = lazy(() => import('./next/reports/WaiterReport.jsx'));
const Expenses = lazy(() => import('./next/reports/Expenses.jsx'));
const ProfitLoss = lazy(() => import('./next/reports/ProfitLoss.jsx'));

const page = (el) => <Suspense fallback={null}>{el}</Suspense>;

function RequireAuth({ children }) {
  return auth.token() ? children : <Navigate to="/login" replace />;
}

// Old /reports/... and /report/... links and bookmarks: owner reports now live at /admin
function OldReportsRedirect() {
  const { pathname, search } = useLocation();
  return <Navigate to={pathname.replace(/^\/reports?/, '/admin') + search} replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Customer side */}
      <Route path="/table/:id" element={page(<TablePage />)} />
      <Route path="/online" element={page(<OnlineOrder />)} />

      {/* Admin = home page (AdminLayout has the Suspense for its pages) */}
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<RequireAuth><AdminLayout /></RequireAuth>}>
        <Route index element={<DineIn />} />
        <Route path="takeaway" element={<CounterOrders type="takeaway" />} />
        <Route path="phone" element={<CounterOrders type="phone" />} />
        <Route path="online-orders" element={<OnlineOrders />} />
        <Route path="menu" element={<MenuManager />} />
        <Route path="waiters" element={<Waiters />} />
        <Route path="qr" element={<QrCodes />} />
        <Route path="history" element={<History />} />
        <Route path="account" element={<Account />} />
        <Route path="bill/:kind/:id" element={<BillPage />} />
      </Route>

      {/* Owner reports (password every time they are opened) */}
      <Route path="/admin" element={<ReportsGate>{page(<ReportsLayout />)}</ReportsGate>}>
        <Route index element={<Dashboard />} />
        <Route path="sales" element={<SalesReport />} />
        <Route path="orders" element={<OrdersReport />} />
        <Route path="scale" element={<ScaleReport />} />
        <Route path="waiters" element={<WaiterReport />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="profit" element={<ProfitLoss />} />
      </Route>
      <Route path="/reports/*" element={<OldReportsRedirect />} />
      <Route path="/report/*" element={<OldReportsRedirect />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
