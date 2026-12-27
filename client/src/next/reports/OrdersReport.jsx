import { Fragment } from 'react';
import {
  BanknoteIcon, CalculatorIcon, CalendarDaysIcon, ChevronDownIcon, ChevronRightIcon, ClockIcon, HourglassIcon, Loader2Icon,
  ReceiptIcon, UtensilsCrossedIcon,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import { WEEKDAYS, hourRange, trendSummary } from '../../components/TrendCharts';
import { ORDER_TYPES, orderCode } from '../../orderTypes';
import { useOrdersReport } from '../../pages/reports/OrdersReport';
import { rs, short, pct } from '../../pages/reports/shared';
import { Notice } from '../manage/MenuManager.jsx';
import { PageHeading, StatCard, StatusBadge } from '../pos/parts.jsx';
import { EmptyRow, ReportCard, Share, TypeName } from './ui.jsx';

const TYPES = [['', 'All'], ...Object.entries(ORDER_TYPES).map(([k, t]) => [k, t.label])];
const time = (d) => new Date(d).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const R = 'text-right tabular-nums whitespace-nowrap';

// Detail of one order type in the new design; same data as pages/reports/OrdersReport.jsx
export default function OrdersReport() {
  const { report, type, data, error, open, setOpen, trends, pending, pickType, orders, sales, itemsSold, daily, byType, items, showWaiter, cols } = useOrdersReport();
  const label = type ? ORDER_TYPES[type].label : 'All orders';
  const t = trends && trendSummary(trends);

  return (
    <>
      <PageHeading title="Orders" sub="Every paid order, by order type">
        <div className="no-print flex flex-wrap gap-2">
          {TYPES.map(([k, l]) => (
            <Button key={k} size="sm" variant={type === k ? 'default' : 'outline'} onClick={() => pickType(k)}>
              {k ? <TypeName type={k} /> : l}
            </Button>
          ))}
        </div>
      </PageHeading>

      {error && <Notice text={error} />}
      {!data && !error && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2Icon className="size-4 animate-spin" />Loading...</p>}
      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard title={`${label} sales`} icon={BanknoteIcon} value={rs(sales)} sub={`${pct(sales, report.summary.sales)}% of total sales`} />
            <StatCard title="Paid orders" icon={ReceiptIcon} value={orders.length} />
            <StatCard title="Avg. order" icon={CalculatorIcon} value={rs(orders.length ? sales / orders.length : 0)} />
            <StatCard title="Items sold" icon={UtensilsCrossedIcon} value={itemsSold} />
            {t && <StatCard title="Peak hour" icon={ClockIcon} value={t.peaks[0] ? hourRange(t.peaks[0].hour) : '-'} sub={t.peaks[0] ? rs(t.peaks[0].sales) : ''} />}
            {t && <StatCard title="Peak day" icon={CalendarDaysIcon} value={t.bestDays[0] ? WEEKDAYS[t.bestDays[0].dow - 1] : '-'} sub={t.bestDays[0] ? rs(t.bestDays[0].sales) : ''} />}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <ReportCard title="Top items" icon={UtensilsCrossedIcon}>
              <Table>
                <TableHeader><TableRow><TableHead>Item</TableHead><TableHead className="text-right">Qty</TableHead><TableHead className="text-right">Sales</TableHead><TableHead>Share</TableHead></TableRow></TableHeader>
                <TableBody>
                  {items.slice(0, 10).map(i => (
                    <TableRow key={i.name}>
                      <TableCell className="font-medium">{i.name}</TableCell>
                      <TableCell className={R}>{i.qty}</TableCell>
                      <TableCell className={R}>{rs(i.revenue)}</TableCell>
                      <TableCell><Share value={i.revenue} max={sales} pct={pct(i.revenue, sales)} /></TableCell>
                    </TableRow>
                  ))}
                  {!items.length && <EmptyRow cols={4}>No items sold</EmptyRow>}
                </TableBody>
              </Table>
            </ReportCard>

            <ReportCard title="Daily summary" icon={CalendarDaysIcon} contentClassName="space-y-6">
              {!type && (
                <Table>
                  <TableHeader><TableRow><TableHead>Order type</TableHead><TableHead className="text-right">Orders</TableHead><TableHead className="text-right">Sales</TableHead><TableHead>Share</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {byType.map(b => (
                      <TableRow key={b.type}>
                        <TableCell className="font-medium"><TypeName type={b.type} /></TableCell>
                        <TableCell className={R}>{b.orders}</TableCell>
                        <TableCell className={R}>{rs(b.sales)}</TableCell>
                        <TableCell><Share value={b.sales} max={sales} pct={pct(b.sales, sales)} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter><TableRow><TableCell>Total</TableCell><TableCell className={R}>{orders.length}</TableCell><TableCell className={R}>{rs(sales)}</TableCell><TableCell>100%</TableCell></TableRow></TableFooter>
                </Table>
              )}
              <Table>
                <TableHeader><TableRow><TableHead>Date</TableHead><TableHead className="text-right">Orders</TableHead><TableHead className="text-right">Sales</TableHead><TableHead className="text-right">Avg. order</TableHead></TableRow></TableHeader>
                <TableBody>
                  {[...daily].reverse().filter(d => d.orders).map(d => (
                    <TableRow key={d.day}>
                      <TableCell>{short(d.day)}</TableCell>
                      <TableCell className={R}>{d.orders}</TableCell>
                      <TableCell className={R}>{rs(d.sales)}</TableCell>
                      <TableCell className={R}>{rs(d.sales / d.orders)}</TableCell>
                    </TableRow>
                  ))}
                  {!orders.length && <EmptyRow cols={4}>No orders in this period</EmptyRow>}
                </TableBody>
                {orders.length > 0 && (
                  <TableFooter><TableRow><TableCell>Total</TableCell><TableCell className={R}>{orders.length}</TableCell><TableCell className={R}>{rs(sales)}</TableCell><TableCell className={R}>{rs(sales / orders.length)}</TableCell></TableRow></TableFooter>
                )}
              </Table>
            </ReportCard>
          </div>

          {pending.length > 0 && (
            <ReportCard title={`Pending orders (${pending.length}) · payment baaki`} icon={HourglassIcon} className="border-status-warning/60"
              hint="Abhi sale mein nahi gine gaye. Paid hone ke baad upar aur neeche ki list mein aa jayenge.">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Order</TableHead><TableHead className="hidden sm:table-cell">Time</TableHead><TableHead>Customer</TableHead><TableHead className="hidden md:table-cell">Items</TableHead><TableHead className="text-right">Total</TableHead><TableHead>Status</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {pending.map(o => (
                    <TableRow key={o.id}>
                      <TableCell className="font-semibold">{orderCode(o)}</TableCell>
                      <TableCell className="hidden sm:table-cell">{new Date(o.created_at).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</TableCell>
                      <TableCell>{o.table_id ? `Table ${o.table_id}` : o.customer_name || '-'}{o.customer_phone && <span className="text-muted-foreground"> · {o.customer_phone}</span>}</TableCell>
                      <TableCell className="hidden max-w-xs truncate md:table-cell">{o.items.map(i => `${i.name} × ${i.qty}`).join(', ')}</TableCell>
                      <TableCell className={R}>{rs(o.total)}</TableCell>
                      <TableCell><StatusBadge order={o} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ReportCard>
          )}

          <ReportCard title={`Every order (${orders.length})`} icon={ReceiptIcon} hint="Click an order to see its items">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead><TableHead className="hidden sm:table-cell">Date</TableHead><TableHead>Paid at</TableHead>
                  {!type && <TableHead className="hidden sm:table-cell">Type</TableHead>}
                  <TableHead>Table / Customer</TableHead>
                  {showWaiter && <TableHead className="hidden sm:table-cell">Waiter</TableHead>}
                  <TableHead className="hidden text-right sm:table-cell">Items</TableHead><TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map(o => {
                  const isOpen = open === o.id;
                  const Chevron = isOpen ? ChevronDownIcon : ChevronRightIcon;
                  return (
                    <Fragment key={o.id}>
                      <TableRow className="cursor-pointer" data-state={isOpen ? 'selected' : undefined} onClick={() => setOpen(isOpen ? null : o.id)}>
                        <TableCell className="font-semibold"><span className="flex items-center gap-1"><Chevron className="no-print size-4 text-muted-foreground" />{orderCode(o)}</span></TableCell>
                        <TableCell className="hidden sm:table-cell">{short(o.day)}</TableCell>
                        <TableCell>{time(o.paid_at)}</TableCell>
                        {!type && <TableCell className="hidden sm:table-cell"><TypeName type={o.order_type} /></TableCell>}
                        <TableCell>{o.table_id ? `Table ${o.table_id}` : o.customer_name || '-'}</TableCell>
                        {showWaiter && <TableCell className="hidden sm:table-cell">{o.waiter_name || '-'}</TableCell>}
                        <TableCell className="hidden text-right tabular-nums whitespace-nowrap sm:table-cell">{o.items.reduce((a, i) => a + i.qty, 0)}</TableCell>
                        <TableCell className={R}>{rs(o.total)}</TableCell>
                      </TableRow>
                      {isOpen && (
                        <TableRow className="hover:bg-transparent">
                          <TableCell colSpan={cols} className="whitespace-normal">
                            <div className="flex flex-wrap gap-2 py-1">
                              {o.items.map(i => <Badge key={i.name} variant="secondary" className="tabular-nums">{i.name} × {i.qty} · {rs(i.qty * i.price)}</Badge>)}
                              {o.customer_phone && <Badge variant="outline">Phone {o.customer_phone}</Badge>}
                              {o.paid_amount != null && <Badge variant="outline" className="tabular-nums">Cash {rs(o.paid_amount)} · Change {rs(o.paid_amount - o.total)}</Badge>}
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  );
                })}
                {!orders.length && <EmptyRow cols={cols}>No paid orders in this period</EmptyRow>}
              </TableBody>
            </Table>
          </ReportCard>
        </>
      )}
    </>
  );
}
