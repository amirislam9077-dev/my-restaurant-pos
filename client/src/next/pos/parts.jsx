import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

import { paidNotServed, statusText } from '../../orderTypes';

// Small pieces shared by the new-design POS pages, in the style of Kasirku's admin pages
// (pages/admin/orders/index.tsx, pages/admin/dashboard/index.tsx).

// Order status as a Kasirku Badge; colours from Kasirku's --status-* tokens
const STATUS_CLASS = {
  pending: 'border-transparent bg-status-warning text-black',
  accepted: '',
  served: 'border-transparent bg-status-good text-white',
  paid: '',
  cancelled: '',
};
const STATUS_VARIANT = { pending: 'default', accepted: 'secondary', served: 'default', paid: 'outline', cancelled: 'destructive' };

export function StatusBadge({ order }) {
  return (
    <Badge
      variant={STATUS_VARIANT[order.status] || 'outline'}
      className={paidNotServed(order) ? 'border-status-good text-status-good' : STATUS_CLASS[order.status]}
    >
      {statusText(order)}
    </Badge>
  );
}

// Page title + one line under it (Kasirku: "Orders Management" / "Manage customer orders…"), with buttons on the right
export function PageHeading({ title, sub, children }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {sub && <p className="text-muted-foreground">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

// Section title inside a page
export function SectionTitle({ children, count, className }) {
  return (
    <h2 className={cn('flex items-center gap-2 text-lg font-semibold', className)}>
      {children}
      {count !== undefined && <Badge variant="secondary" className="tabular-nums">{count}</Badge>}
    </h2>
  );
}

// Kasirku's empty state: grey icon, one bold line, one muted line
export function Empty({ icon: Icon, title, sub }) {
  return (
    <div className="rounded-xl border border-dashed py-10 text-center">
      {Icon && <Icon className="mx-auto size-10 text-muted-foreground" />}
      <h3 className="mt-2 text-sm font-medium">{title}</h3>
      {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
    </div>
  );
}

// Dashboard stat card (Kasirku: CardHeader with title + icon, big number, small line under it)
export function StatCard({ title, value, sub, icon: Icon, tone }) {
  const toneClass = { good: 'text-status-good', warning: 'text-status-warning', critical: 'text-status-critical' }[tone] || '';
  return (
    <Card className="min-w-0 gap-1 py-3">
      <CardHeader className="flex flex-row items-center justify-between gap-2 px-3.5">
        <CardDescription className="truncate text-xs font-medium">{title}</CardDescription>
        {Icon && <Icon className={cn('size-3.5 shrink-0 text-muted-foreground', toneClass)} />}
      </CardHeader>
      <CardContent className="px-3.5">
        <CardTitle className={cn('text-lg font-bold tabular-nums sm:text-xl', toneClass)}>{value}</CardTitle>
        {sub && <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{sub}</p>}
      </CardContent>
    </Card>
  );
}
