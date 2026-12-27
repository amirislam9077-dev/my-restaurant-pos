import { lazy, Suspense } from 'react';
import { Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import TablePage from './pages/TablePage';
import OnlineOrder from './pages/OnlineOrder';
import Login from './pages/admin/Login';
import AdminLayout from './pages/admin/AdminLayout';
import DineIn from './pages/admin/DineIn';
import CounterOrders from './pages/admin/CounterOrders';
import OnlineOrders from './pages/admin/OnlineOrders';
import MenuManager from './pages/admin/MenuManager';
import QrCodes from './pages/admin/QrCodes';
import History from './pages/admin/History';
import Waiters from './pages/admin/Waiters';
import BillPage from './pages/admin/BillPage';
import ReportsLayout from './pages/reports/ReportsLayout';
import ReportsGate from './pages/reports/ReportsGate';
import Account from './pages/admin/Account';
import Dashboard from './pages/reports/Dashboard';
import SalesReport from './pages/reports/SalesReport';
import OrdersReport from './pages/reports/OrdersReport';
import Scale from './pages/reports/Scale';
import WaiterReport from './pages/reports/WaiterReport';
import Expenses from './pages/reports/Expenses';
import ProfitLoss from './pages/reports/ProfitLoss';
import { auth } from './api';
import { isNewDesign } from './next/design.js';

// New design: the POS order pages in Kasirku's look (loaded only when the switch is on; AdminLayout has the Suspense)
const NxDineIn = lazy(() => import('./next/pos/DineIn.jsx'));
const NxCounterOrders = lazy(() => import('./next/pos/CounterOrders.jsx'));
const NxOnlineOrders = lazy(() => import('./next/pos/OnlineOrders.jsx'));
const NxMenuManager = lazy(() => import('./next/manage/MenuManager.jsx'));
const NxWaiters = lazy(() => import('./next/manage/Waiters.jsx'));
const NxQrCodes = lazy(() => import('./next/manage/QrCodes.jsx'));
const NxHistory = lazy(() => import('./next/manage/History.jsx'));
const NxAccount = lazy(() => import('./next/manage/Account.jsx'));
const NxLogin = lazy(() => import('./next/manage/Login.jsx'));
const NxDashboard = lazy(() => import('./next/reports/Dashboard.jsx'));
const NxSalesReport = lazy(() => import('./next/reports/SalesReport.jsx'));
const NxOrdersReport = lazy(() => import('./next/reports/OrdersReport.jsx'));
const NxScaleReport = lazy(() => import('./next/reports/ScaleReport.jsx'));
const NxWaiterReport = lazy(() => import('./next/reports/WaiterReport.jsx'));
const NxExpenses = lazy(() => import('./next/reports/Expenses.jsx'));
const NxProfitLoss = lazy(() => import('./next/reports/ProfitLoss.jsx'));
const NxTablePage = lazy(() => import('./next/customer/TablePage.jsx'));
const NxOnlineOrder = lazy(() => import('./next/customer/OnlineOrder.jsx'));
const pick = (oldPage, newPage) => (isNewDesign() ? newPage : oldPage);

function RequireAuth({ children }) {
  return auth.token() ? children : <Navigate to="/login" replace />;
}

// Customer pages (QR table menu, online order) keep the website header
function CustomerPage({ children }) {
  return (
    <>
      <header className="topbar no-print">
        <span className="brand">🍽️ My Restaurant</span>
        <nav>
          <Link to="/online">Order Online</Link>
        </nav>
      </header>
      <main className="container">{children}</main>
    </>
  );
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
      <Route path="/table/:id" element={pick(<CustomerPage><TablePage /></CustomerPage>, <Suspense fallback={null}><NxTablePage /></Suspense>)} />
      <Route path="/online" element={pick(<OnlineOrder />, <Suspense fallback={null}><NxOnlineOrder /></Suspense>)} />

      {/* Admin = home page */}
      <Route path="/login" element={pick(
        <>
          <header className="topbar"><span className="brand">🍽️ My Restaurant</span></header>
          <main className="container"><Login /></main>
        </>,
        <Suspense fallback={null}><NxLogin /></Suspense>,
      )} />
      <Route path="/" element={<RequireAuth><AdminLayout /></RequireAuth>}>
        <Route index element={pick(<DineIn />, <NxDineIn />)} />
        <Route path="takeaway" element={pick(<CounterOrders type="takeaway" />, <NxCounterOrders type="takeaway" />)} />
        <Route path="phone" element={pick(<CounterOrders type="phone" />, <NxCounterOrders type="phone" />)} />
        <Route path="online-orders" element={pick(<OnlineOrders />, <NxOnlineOrders />)} />
        <Route path="menu" element={pick(<MenuManager />, <NxMenuManager />)} />
        <Route path="waiters" element={pick(<Waiters />, <NxWaiters />)} />
        <Route path="qr" element={pick(<QrCodes />, <NxQrCodes />)} />
        <Route path="history" element={pick(<History />, <NxHistory />)} />
        <Route path="account" element={pick(<Account />, <NxAccount />)} />
        <Route path="bill/:kind/:id" element={<BillPage />} />
      </Route>
      {/* Owner reports with a left navbar */}
      <Route path="/admin" element={<ReportsGate><ReportsLayout /></ReportsGate>}>
        <Route index element={pick(<Dashboard />, <NxDashboard />)} />
        <Route path="sales" element={pick(<SalesReport />, <NxSalesReport />)} />
        <Route path="orders" element={pick(<OrdersReport />, <NxOrdersReport />)} />
        <Route path="scale" element={pick(<Scale />, <NxScaleReport />)} />
        <Route path="waiters" element={pick(<WaiterReport />, <NxWaiterReport />)} />
        <Route path="expenses" element={pick(<Expenses />, <NxExpenses />)} />
        <Route path="profit" element={pick(<ProfitLoss />, <NxProfitLoss />)} />
      </Route>
      <Route path="/reports/*" element={<OldReportsRedirect />} />
      <Route path="/report/*" element={<OldReportsRedirect />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
