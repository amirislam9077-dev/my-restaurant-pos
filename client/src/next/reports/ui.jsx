import { Link } from 'react-router-dom';
import { ArrowRightIcon, PhoneIcon, ShoppingBagIcon, TrendingDownIcon, TrendingUpIcon, UtensilsIcon, WifiIcon } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from 'recharts';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip } from '@/components/ui/chart';
import { TableCell, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

import { ORDER_TYPES } from '../../orderTypes';
import { COLORS, rs } from '../../lib/reports';

// Pieces shared by the new-design report pages, in the style of Kasirku's admin dashboard
// (pages/admin/dashboard/index.tsx, components/dashboard/*-chart.tsx).

// A report section: Kasirku Card with a title, an optional line under it and an optional "View all" link
export function ReportCard({ title, icon: Icon, hint, more, className, contentClassName, children }) {
  return (
    <Card className={cn('min-w-0 gap-4', className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-base">{Icon && <Icon className="size-4" />}{title}</CardTitle>
          {hint && <CardDescription>{hint}</CardDescription>}
        </div>
        {more && (
          <Link to={more.to} className="flex shrink-0 items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
            {more.label || 'View all'}<ArrowRightIcon className="size-3.5" />
          </Link>
        )}
      </CardHeader>
      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
  );
}

// "No data" row inside a table
export function EmptyRow({ cols, children }) {
  return (
    <TableRow>
      <TableCell colSpan={cols} className="py-6 text-center text-muted-foreground">{children}</TableCell>
    </TableRow>
  );
}

// Share of a total: a thin bar + the percent
export function Share({ value, max, pct }) {
  return (
    <span className="flex items-center gap-2">
      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
        <span className="block h-full rounded-full bg-chart-1" style={{ width: `${max ? Math.min(100, (value / max) * 100) : 0}%` }} />
      </span>
      {pct !== undefined && <span className="text-xs text-muted-foreground tabular-nums">{pct}%</span>}
    </span>
  );
}

// Profit or loss in words with an arrow (never colour alone)
export function ProfitValue({ value, className }) {
  if (!value) return <span className={cn('text-muted-foreground tabular-nums', className)}>{rs(0)}</span>;
  const up = value > 0;
  const Icon = up ? TrendingUpIcon : TrendingDownIcon;
  // icon + word stay together; the amount may go to the next line in a narrow box
  return (
    <span className={cn('inline-flex flex-wrap items-center gap-x-1 tabular-nums', className)}>
      <span className="inline-flex items-center gap-1 whitespace-nowrap"><Icon className="size-4" style={{ color: up ? COLORS.profit : COLORS.loss }} />{up ? 'Profit' : 'Loss'}</span>
      <span className="whitespace-nowrap">{rs(Math.abs(value))}</span>
    </span>
  );
}

// Short money for chart axes: Rs 12.5K, Rs 1.2M
const compact = (v) => `Rs ${new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(v)}`;

/**
 * Bar chart (Recharts in Kasirku's ChartContainer).
 * data:  [{ label, value, tip? }]  · name: what the bars are (tooltip)
 * color: CSS colour; colorFor(value) gives a per-bar colour (profit blue / loss red)
 */
export function SalesBars({ data, name = 'Sale', color = 'var(--chart-1)', colorFor, height = 240 }) {
  const config = { value: { label: name, color } };
  return (
    <ChartContainer config={config} className="aspect-auto w-full" style={{ height }}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" strokeOpacity={0.6} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={12} className="fill-muted-foreground text-xs" />
        <YAxis tickLine={false} axisLine={false} tickMargin={8} width={70} tickFormatter={compact} className="fill-muted-foreground text-xs" />
        <ChartTooltip
          cursor={{ fill: 'var(--muted)', opacity: 0.6 }}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const p = payload[0].payload;
            const c = colorFor ? colorFor(p.value) : color;
            return (
              <div className="grid min-w-[10rem] gap-1 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl">
                <div className="font-medium text-foreground">{p.tip || p.label}</div>
                <div className="flex items-center gap-2">
                  <span className="size-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: c }} />
                  <span className="text-muted-foreground">{colorFor ? (p.value < 0 ? 'Loss' : 'Profit') : name}</span>
                  <span className="ml-auto font-medium text-foreground tabular-nums">{rs(colorFor ? Math.abs(p.value) : p.value)}</span>
                </div>
              </div>
            );
          }}
        />
        <Bar dataKey="value" fill="var(--color-value)" radius={[4, 4, 0, 0]} maxBarSize={32}>
          {colorFor && data.map((d, i) => <Cell key={i} fill={colorFor(d.value)} />)}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}

// Ranked list next to a chart (peak hours / peak days)
export function RankList({ rows, empty }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <ol className="space-y-2">
      {rows.map((r, n) => (
        <li key={r.key} className="flex items-start gap-3 rounded-lg border px-3 py-2">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground tabular-nums">{n + 1}</span>
          <div className="min-w-0">
            <p className="text-sm font-medium">{r.title}</p>
            <p className="text-xs text-muted-foreground tabular-nums">{r.sub}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

// Order type with its icon (same icons as the POS sidebar)
const TYPE_ICONS = { dine_in: UtensilsIcon, takeaway: ShoppingBagIcon, phone: PhoneIcon, online: WifiIcon };
export function TypeName({ type }) {
  const Icon = TYPE_ICONS[type];
  return <span className="inline-flex items-center gap-2">{Icon && <Icon className="size-4 text-muted-foreground" />}{ORDER_TYPES[type]?.label || type}</span>;
}
