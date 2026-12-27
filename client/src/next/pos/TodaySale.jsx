import { Link } from 'react-router-dom';
import { BarChart3Icon, CircleXIcon, HourglassIcon, ReceiptTextIcon, TrendingUpIcon, WalletIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

import { time, useTodaySale } from '../../components/TodaySale';
import { ORDER_TYPES, money, orderCode } from '../../orderTypes';
import { SectionTitle, StatCard } from './parts.jsx';

// "Today Sale" in the new design: a large Kasirku dialog with dashboard stat cards and a table.
// Same data as the old components/TodaySale.jsx (useTodaySale); loaded each time it opens.
export default function TodaySale({ open, onClose }) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl"><WalletIcon className="size-5" />Today's sale</DialogTitle>
          <DialogDescription>
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
          </DialogDescription>
        </DialogHeader>
        {open && <Body onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function Body({ onClose }) {
  const { report, orders, error, pick, setPick, day, s, byType, list } = useTodaySale();
  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!report) return <p className="text-sm text-muted-foreground">Loading…</p>;

  const typeButton = (key, label, sales, n) => (
    <button
      key={key}
      type="button"
      onClick={() => setPick(key)}
      className={cn(
        'flex flex-col items-start gap-0.5 rounded-xl border px-4 py-3 text-left shadow-xs transition-colors hover:bg-accent',
        pick === key && 'border-primary ring-1 ring-primary',
      )}
    >
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-lg font-bold tabular-nums">{money(sales)}</span>
      <span className="text-xs text-muted-foreground">{n} orders</span>
    </button>
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Total sale (paid)" value={money(s.sales)} sub={`${s.orders} orders · avg. ${money(Math.round(s.avgOrder))}`} icon={WalletIcon} tone="good" />
        <StatCard title="Unpaid open orders" value={money(s.openAmount)} sub={`${s.openOrders} orders payment ke intezar mein`} icon={HourglassIcon} tone="warning" />
        <StatCard title="Cancelled" value={money(s.cancelledAmount)} sub={`${s.cancelledOrders} orders (sale mein nahi)`} icon={CircleXIcon} tone="critical" />
        <StatCard title="Expenses" value={money(s.expenses)} sub="Aaj ka kharcha" icon={ReceiptTextIcon} />
        <StatCard title="Profit (sale − expenses)" value={money(s.profit)} sub="Aaj" icon={TrendingUpIcon} />
      </div>

      <section className="flex flex-col gap-3">
        <SectionTitle>Sale by order type <span className="text-sm font-normal text-muted-foreground">· type par click karein</span></SectionTitle>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {typeButton('all', 'All types', s.sales, s.orders)}
          {byType.map((t) => typeButton(t.type, ORDER_TYPES[t.type].label, t.sales, t.orders))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle count={list.length}>{pick === 'all' ? 'Aaj ke sab paid orders' : `${ORDER_TYPES[pick].label} orders aaj`}</SectionTitle>
        {!orders && <p className="text-sm text-muted-foreground">Loading…</p>}
        {orders && !list.length && <p className="rounded-xl border border-dashed py-6 text-center text-sm text-muted-foreground">Is type ka aaj koi paid order nahi.</p>}
        {list.length > 0 && (
          <Card className="py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Table / Customer</TableHead>
                  <TableHead>Waiter</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-medium">{orderCode(o)}</TableCell>
                    <TableCell className="tabular-nums">{time(o.paid_at)}</TableCell>
                    <TableCell>{ORDER_TYPES[o.order_type].label}</TableCell>
                    <TableCell>{o.table_id ? `Table ${o.table_id}` : o.customer_name || 'Cash customer'}</TableCell>
                    <TableCell>{o.waiter_name || '—'}</TableCell>
                    <TableCell className="max-w-64 truncate text-muted-foreground">{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{money(o.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={6}>Total ({list.length} orders)</TableCell>
                  <TableCell className="text-right tabular-nums">{money(list.reduce((a, o) => a + o.total, 0))}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </Card>
        )}
      </section>

      <Button asChild variant="outline" className="self-start">
        <Link to={`/admin?from=${day}&to=${day}`} onClick={onClose}><BarChart3Icon />Poori report kholein</Link>
      </Button>
    </div>
  );
}
