import { useNavigate, useOutletContext } from 'react-router-dom';
import { BanknoteIcon, BarChart3Icon, CalculatorIcon, ClockIcon, ReceiptIcon, ShapesIcon, UtensilsCrossedIcon } from 'lucide-react';

import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import { hourLabel, salesBreakdown } from '../../pages/reports/SalesReport';
import { rs, short, pct } from '../../pages/reports/shared';
import { PageHeading, StatCard } from '../pos/parts.jsx';
import { EmptyRow, ReportCard, SalesBars, Share, TypeName } from './ui.jsx';

// Sales report in the new design; same figures as pages/reports/SalesReport.jsx
export default function SalesReport() {
  const { report, from, to } = useOutletContext();
  const navigate = useNavigate();
  const { summary: s, daily, byType, items, byHour } = report;
  const { maxItem, categories, hours } = salesBreakdown(report);

  return (
    <>
      <PageHeading title="Sales" sub="Paid sales by day, order type, category, hour and item" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Sales" icon={BanknoteIcon} value={rs(s.sales)} />
        <StatCard title="Paid orders" icon={ReceiptIcon} value={s.orders} />
        <StatCard title="Avg. order" icon={CalculatorIcon} value={rs(s.avgOrder)} />
        <StatCard title="Items sold" icon={UtensilsCrossedIcon} value={items.reduce((t, i) => t + i.qty, 0)} />
      </div>

      <ReportCard title="Daily Sales" icon={BarChart3Icon} contentClassName="space-y-4">
        <SalesBars data={daily.map(d => ({ label: short(d.day), tip: `${short(d.day)} · ${d.orders} orders`, value: d.sales }))} />
        <Table>
          <TableHeader><TableRow><TableHead>Date</TableHead><TableHead className="text-right">Orders</TableHead><TableHead className="text-right">Sales</TableHead><TableHead className="text-right">Avg. order</TableHead></TableRow></TableHeader>
          <TableBody>
            {[...daily].reverse().map(d => (
              <TableRow key={d.day}>
                <TableCell>{short(d.day)}</TableCell>
                <TableCell className="text-right tabular-nums whitespace-nowrap">{d.orders}</TableCell>
                <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(d.sales)}</TableCell>
                <TableCell className="text-right tabular-nums whitespace-nowrap">{d.orders ? rs(d.sales / d.orders) : '-'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell>Total</TableCell>
              <TableCell className="text-right tabular-nums whitespace-nowrap">{s.orders}</TableCell>
              <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(s.sales)}</TableCell>
              <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(s.avgOrder)}</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </ReportCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <ReportCard title="Sales by order type" hint="Click a row to see its orders">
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
              {!byType.length && <EmptyRow cols={4}>No sales in this period</EmptyRow>}
            </TableBody>
          </Table>
        </ReportCard>
        <ReportCard title="Sales by category" icon={ShapesIcon}>
          <Table>
            <TableHeader><TableRow><TableHead>Category</TableHead><TableHead className="text-right">Qty</TableHead><TableHead className="text-right">Sales</TableHead><TableHead>Share</TableHead></TableRow></TableHeader>
            <TableBody>
              {categories.map(c => (
                <TableRow key={c.category}>
                  <TableCell className="font-medium">{c.category}</TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">{c.qty}</TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(c.revenue)}</TableCell>
                  <TableCell><Share value={c.revenue} max={s.sales} pct={pct(c.revenue, s.sales)} /></TableCell>
                </TableRow>
              ))}
              {!categories.length && <EmptyRow cols={4}>No items sold</EmptyRow>}
            </TableBody>
          </Table>
        </ReportCard>
      </div>

      {byHour.length > 0 && (
        <ReportCard title="Busiest hours" icon={ClockIcon} hint="Sales by hour of the day">
          <SalesBars height={200} data={hours.map(h => ({ label: hourLabel(h.hour), tip: `${hourLabel(h.hour)} · ${h.orders} orders`, value: h.sales }))} />
        </ReportCard>
      )}

      <ReportCard title={`Sales by item (${items.length})`} icon={UtensilsCrossedIcon}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="hidden w-10 sm:table-cell">#</TableHead><TableHead>Item</TableHead><TableHead className="hidden sm:table-cell">Category</TableHead>
              <TableHead className="text-right">Qty</TableHead><TableHead className="text-right">Sales</TableHead><TableHead className="hidden sm:table-cell" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((i, n) => (
              <TableRow key={i.name}>
                <TableCell className="hidden text-muted-foreground tabular-nums sm:table-cell">{n + 1}</TableCell>
                <TableCell className="font-medium">{i.name}</TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">{i.category}</TableCell>
                <TableCell className="text-right tabular-nums whitespace-nowrap">{i.qty}</TableCell>
                <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(i.revenue)}</TableCell>
                <TableCell className="hidden sm:table-cell"><Share value={i.revenue} max={maxItem} /></TableCell>
              </TableRow>
            ))}
            {!items.length && <EmptyRow cols={6}>No items sold in this period</EmptyRow>}
          </TableBody>
        </Table>
      </ReportCard>
    </>
  );
}
