import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import {
  BanknoteIcon, BarChart3Icon, CalculatorIcon, ClockIcon, ReceiptTextIcon, TrendingUpIcon, UsersIcon, UtensilsCrossedIcon, XCircleIcon,
} from 'lucide-react';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import { ORDER_TYPES } from '../../orderTypes';
import { rs, pct, short } from '../../lib/reports';
import { PageHeading, StatCard } from '../pos/parts.jsx';
import { EmptyRow, ProfitValue, ReportCard, SalesBars, Share, TypeName } from './ui.jsx';

// Owner dashboard in the new design, from Kasirku's admin dashboard (stat cards, revenue chart, tables).
// Report data comes from ReportsLayout (Outlet context).
export default function Dashboard() {
  const { report, from, to } = useOutletContext();
  const navigate = useNavigate();
  const { summary: s, daily, items, waiters } = report;
  // every order type gets a row (0 when it had no paid orders), so Online etc. never disappear
  const byType = Object.keys(ORDER_TYPES).map(type => report.byType.find(t => t.type === type) || { type, orders: 0, sales: 0 });
  const q = `?from=${from}&to=${to}`;
  const topWaiters = waiters.filter(w => w.orders).slice(0, 5);

  return (
    <>
      <PageHeading title="Dashboard" sub="Sales, expenses and profit for the selected dates" />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <StatCard title="Total Sales" icon={BanknoteIcon} value={rs(s.sales)} sub={`${s.orders} paid orders`} />
        <StatCard title="Total Expenses" icon={ReceiptTextIcon} value={rs(s.expenses)}
          sub={<Link to={`/admin/expenses${q}`} className="no-print underline-offset-4 hover:underline">Add expense →</Link>} />
        <StatCard title="Profit / Loss" icon={TrendingUpIcon} value={<ProfitValue value={s.profit} />}
          sub={s.sales ? `${pct(s.profit, s.sales)}% of sales` : ''} />
        <StatCard title="Avg. order" icon={CalculatorIcon} value={rs(s.avgOrder)} />
        <StatCard title="Cancelled" icon={XCircleIcon} value={s.cancelledOrders} sub={rs(s.cancelledAmount)} />
        <StatCard title="Open orders" icon={ClockIcon} value={s.openOrders} sub={`${rs(s.openAmount)} payment pending`} />
      </div>

      {daily.length > 1 && (
        <ReportCard title="Daily Sales" icon={BarChart3Icon} hint="Paid sales per day" more={{ to: `/admin/sales${q}`, label: 'Sales report' }}>
          <SalesBars data={daily.map(d => ({ label: short(d.day), tip: `${short(d.day)} · ${d.orders} orders`, value: d.sales }))} />
        </ReportCard>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <ReportCard title="Sales by order type" hint="Click a row to see its orders" className="lg:col-span-2">
          <Table>
            <TableHeader><TableRow><TableHead>Type</TableHead><TableHead className="text-right">Orders</TableHead><TableHead className="text-right">Sales</TableHead><TableHead>Share</TableHead></TableRow></TableHeader>
            <TableBody>
              {byType.map(t => (
                <TableRow key={t.type} className="cursor-pointer" title="Click for details"
                  onClick={() => navigate(`/admin/orders?from=${from}&to=${to}&type=${t.type}`)}>
                  <TableCell className="font-medium"><TypeName type={t.type} /></TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">{t.orders}</TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(t.sales)}</TableCell>
                  <TableCell><Share value={t.sales} max={s.sales} pct={pct(t.sales, s.sales)} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ReportCard>

        <ReportCard title="Top 5 items" icon={UtensilsCrossedIcon} more={{ to: `/admin/sales${q}` }}>
          <Table>
            <TableHeader><TableRow><TableHead>Item</TableHead><TableHead className="text-right">Qty</TableHead><TableHead className="text-right">Sales</TableHead></TableRow></TableHeader>
            <TableBody>
              {items.slice(0, 5).map(i => (
                <TableRow key={i.name}>
                  <TableCell className="font-medium">{i.name}</TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">{i.qty}</TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(i.revenue)}</TableCell>
                </TableRow>
              ))}
              {!items.length && <EmptyRow cols={3}>No items sold</EmptyRow>}
            </TableBody>
          </Table>
        </ReportCard>

        <ReportCard title="Top waiters" icon={UsersIcon} more={{ to: `/admin/waiters${q}` }}>
          <Table>
            <TableHeader><TableRow><TableHead>Waiter</TableHead><TableHead className="text-right">Orders</TableHead><TableHead className="text-right">Sales</TableHead></TableRow></TableHeader>
            <TableBody>
              {topWaiters.map(w => (
                <TableRow key={w.id}>
                  <TableCell className="font-medium">{w.name}</TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">{w.orders}</TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(w.sales)}</TableCell>
                </TableRow>
              ))}
              {!topWaiters.length && <EmptyRow cols={3}>No paid waiter orders</EmptyRow>}
            </TableBody>
          </Table>
        </ReportCard>
      </div>
    </>
  );
}
