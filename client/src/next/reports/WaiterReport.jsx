import { BanknoteIcon, TrophyIcon, UserCheckIcon, UtensilsIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

import { useWaiterReport } from '../../pages/reports/WaiterReport';
import { rs, short, pct } from '../../pages/reports/shared';
import { PageHeading, StatCard } from '../pos/parts.jsx';
import { EmptyRow, ReportCard, SalesBars, Share } from './ui.jsx';

// Waiter performance in the new design; same figures as pages/reports/WaiterReport.jsx
export default function WaiterReport() {
  const { waiters, working, totalSales, maxSales, selected, setSelectedId, selDaily } = useWaiterReport();

  return (
    <>
      <PageHeading title="Waiters" sub="Only paid Dine-In orders are counted" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Active waiters" icon={UserCheckIcon} value={`${working.length} / ${waiters.length}`} />
        <StatCard title="Waiter orders" icon={UtensilsIcon} value={working.reduce((t, w) => t + w.orders, 0)} />
        <StatCard title="Waiter sales" icon={BanknoteIcon} value={rs(totalSales)} />
        <StatCard title="Top seller" icon={TrophyIcon} value={working[0]?.name || '-'} sub={working[0] ? rs(working[0].sales) : ''} />
      </div>

      <ReportCard title="Waiter performance" hint="Click a waiter to see their daily report">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="hidden w-10 sm:table-cell">#</TableHead><TableHead>Waiter</TableHead><TableHead className="text-right">Orders</TableHead>
              <TableHead className="hidden text-right sm:table-cell">Tables</TableHead><TableHead className="hidden text-right sm:table-cell">Items</TableHead>
              <TableHead className="text-right">Sales</TableHead><TableHead className="hidden text-right sm:table-cell">Avg. order</TableHead><TableHead>Share</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {waiters.map((w, n) => (
              <TableRow key={w.id} data-state={selected?.id === w.id ? 'selected' : undefined}
                className={cn('cursor-pointer', selected?.id === w.id && 'font-medium')} onClick={() => setSelectedId(w.id)}>
                <TableCell className="hidden text-muted-foreground tabular-nums sm:table-cell">{n + 1}</TableCell>
                <TableCell>
                  <span className="flex items-center gap-2">{w.name}{!w.active && <Badge variant="outline">Inactive</Badge>}</span>
                </TableCell>
                <TableCell className="text-right tabular-nums whitespace-nowrap">{w.orders}</TableCell>
                <TableCell className="hidden text-right tabular-nums whitespace-nowrap sm:table-cell">{w.tablesServed}</TableCell>
                <TableCell className="hidden text-right tabular-nums whitespace-nowrap sm:table-cell">{w.items}</TableCell>
                <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(w.sales)}</TableCell>
                <TableCell className="hidden text-right tabular-nums whitespace-nowrap sm:table-cell">{w.orders ? rs(w.avgOrder) : '-'}</TableCell>
                <TableCell><Share value={w.sales} max={maxSales} pct={pct(w.sales, totalSales)} /></TableCell>
              </TableRow>
            ))}
            {!waiters.length && <EmptyRow cols={8}>No waiters yet</EmptyRow>}
          </TableBody>
        </Table>
      </ReportCard>

      {selected && (
        <ReportCard title={`${selected.name} · daily`} icon={UtensilsIcon} contentClassName="space-y-4">
          {selDaily.some(d => d.orders) && <SalesBars height={200} name={`${selected.name} sales`}
            data={selDaily.map(d => ({ label: short(d.day), tip: `${short(d.day)} · ${d.orders} orders`, value: d.sales }))} />}
          <Table>
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead className="text-right">Orders</TableHead><TableHead className="text-right">Sales</TableHead></TableRow></TableHeader>
            <TableBody>
              {[...selDaily].reverse().filter(d => d.orders).map(d => (
                <TableRow key={d.day}>
                  <TableCell>{short(d.day)}</TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">{d.orders}</TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(d.sales)}</TableCell>
                </TableRow>
              ))}
              {!selDaily.some(d => d.orders) && <EmptyRow cols={3}>No orders in this period</EmptyRow>}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell>Total</TableCell>
                <TableCell className="text-right tabular-nums whitespace-nowrap">{selected.orders}</TableCell>
                <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(selected.sales)}</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </ReportCard>
      )}
    </>
  );
}
