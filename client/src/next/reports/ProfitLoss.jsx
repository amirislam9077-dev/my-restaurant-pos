import { useOutletContext } from 'react-router-dom';
import { BanknoteIcon, BarChart3Icon, CalendarDaysIcon, FileTextIcon, ReceiptTextIcon, TrendingUpIcon } from 'lucide-react';

import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

import { ORDER_TYPES } from '../../orderTypes';
import { COLORS, rs, short, pct } from '../../pages/reports/shared';
import { PageHeading, StatCard } from '../pos/parts.jsx';
import { ProfitValue, ReportCard, SalesBars } from './ui.jsx';

const Line = ({ label, value, className }) => (
  <div className={cn('flex items-center justify-between gap-4 py-1.5 text-sm', className)}>
    <span>{label}</span><span className="tabular-nums">{value}</span>
  </div>
);

// Profit & loss statement in the new design: sales minus expenses (same figures as pages/reports/ProfitLoss.jsx)
export default function ProfitLoss() {
  const { report } = useOutletContext();
  const { summary: s, daily, byType, expenseByCategory } = report;
  const profitDays = daily.filter(d => d.profit > 0).length;
  const lossDays = daily.filter(d => d.profit < 0).length;

  return (
    <>
      <PageHeading title="Profit & Loss" sub="Sales minus expenses" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Sales" icon={BanknoteIcon} value={rs(s.sales)} />
        <StatCard title="Expenses" icon={ReceiptTextIcon} value={rs(s.expenses)} />
        <StatCard title="Net" icon={TrendingUpIcon} value={<ProfitValue value={s.profit} />} sub={s.sales ? `Margin ${pct(s.profit, s.sales)}%` : ''} />
        <StatCard title="Days" icon={CalendarDaysIcon} value={`${profitDays} profit · ${lossDays} loss`} />
      </div>

      <ReportCard title="Daily Profit / Loss" icon={BarChart3Icon}
        hint={<span className="flex flex-wrap gap-4">
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px]" style={{ background: COLORS.profit }} />▲ Profit</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px]" style={{ background: COLORS.loss }} />▼ Loss</span>
        </span>}>
        <SalesBars name="Profit / Loss" height={240} colorFor={(v) => (v >= 0 ? COLORS.profit : COLORS.loss)}
          data={daily.map(d => ({ label: short(d.day), tip: `${short(d.day)} · Sales ${rs(d.sales)} − Exp ${rs(d.expenses)}`, value: d.profit }))} />
      </ReportCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <ReportCard title="Profit & Loss Statement" icon={FileTextIcon}>
          <p className="pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Income (Sales)</p>
          {byType.map(t => <Line key={t.type} label={ORDER_TYPES[t.type].label} value={rs(t.sales)} />)}
          <Line label="Total Sales" value={rs(s.sales)} className="border-t font-semibold" />

          <p className="pt-4 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Expenses</p>
          {expenseByCategory.map(c => <Line key={c.category} label={c.category} value={`− ${rs(c.amount)}`} />)}
          {!expenseByCategory.length && <Line label="No expenses recorded" value={rs(0)} className="text-muted-foreground" />}
          <Line label="Total Expenses" value={`− ${rs(s.expenses)}`} className="border-t font-semibold" />

          <Separator className="my-3" />
          <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2.5 font-bold">
            <span className="flex items-center gap-2">
              <span style={{ color: s.profit >= 0 ? COLORS.profit : COLORS.loss }}>{s.profit >= 0 ? '▲' : '▼'}</span>
              {s.profit >= 0 ? 'NET PROFIT' : 'NET LOSS'}
            </span>
            <span className="tabular-nums">{rs(Math.abs(s.profit))}</span>
          </div>
        </ReportCard>

        <ReportCard title="Daily breakdown" icon={CalendarDaysIcon}>
          <Table>
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead className="text-right">Sales</TableHead><TableHead className="text-right">Expenses</TableHead><TableHead className="text-right">Profit / Loss</TableHead></TableRow></TableHeader>
            <TableBody>
              {[...daily].reverse().map(d => (
                <TableRow key={d.day}>
                  <TableCell>{short(d.day)}</TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(d.sales)}</TableCell>
                  <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(d.expenses)}</TableCell>
                  <TableCell className="text-right"><ProfitValue value={d.profit} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell>Total</TableCell>
                <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(s.sales)}</TableCell>
                <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(s.expenses)}</TableCell>
                <TableCell className="text-right"><ProfitValue value={s.profit} /></TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </ReportCard>
      </div>
    </>
  );
}
