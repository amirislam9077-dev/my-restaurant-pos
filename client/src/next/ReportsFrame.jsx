import { useLocation } from 'react-router-dom';
import {
  ArrowLeftIcon, ClipboardListIcon, GlobeIcon, LayoutDashboardIcon, PrinterIcon, ReceiptTextIcon,
  ScaleIcon, ShieldCheckIcon, TrendingUpIcon, UsersIcon, WalletIcon,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

import Frame from './Frame.jsx';

// Owner reports in the new design: the old left menu as the sidebar, the old date row as a bar above the page.
// Everything it shows and does comes from ReportsLayout (same presets, same URL ?from=&to=, same Print).
const LINKS = [
  ['/admin', 'Dashboard', LayoutDashboardIcon],
  ['/admin/orders', 'Orders', ClipboardListIcon],
  ['/admin/scale', 'Scale', ScaleIcon],
  ['/admin/sales', 'Sales', WalletIcon],
  ['/admin/waiters', 'Waiters', UsersIcon],
  ['/admin/expenses', 'Expenses', ReceiptTextIcon],
  ['/admin/profit', 'Profit & Loss', TrendingUpIcon],
];

// The "📅 date range" line stays inside the page (ReportsLayout), so it is still on the printout.
export default function ReportsFrame({ from, to, presets, active, setRange, user, onLogout, children }) {
  const { pathname } = useLocation();
  const q = `?from=${from}&to=${to}`;
  const groups = [{ label: 'Reports', items: LINKS.map(([href, title, icon]) => ({ href, title, icon, end: true, query: q })) }];
  // new tabs, so the reports stay open (and don't ask for the password again) — as before
  const footer = [
    { href: '/online', title: 'Website', icon: GlobeIcon, external: true },
    { href: '/', title: 'Orders (POS)', icon: ArrowLeftIcon, external: true },
  ];
  const title = LINKS.find(([href]) => href === pathname)?.[1] || 'Reports';

  const top = (
    <div className="no-print flex flex-wrap items-center gap-2 border-b bg-background px-4 py-2.5 md:px-6">
      {/* phones: the quick ranges stay on one line and scroll sideways */}
      <div className="-mx-1 flex w-full gap-1 overflow-x-auto px-1 [scrollbar-width:none] sm:mx-0 sm:w-auto sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
        {presets.map(([key, label, fn]) => (
          <Button key={key} size="sm" variant={active === key ? 'secondary' : 'ghost'} className={cn('shrink-0', active === key && 'font-semibold')} onClick={() => setRange(...fn())}>
            {label}
          </Button>
        ))}
      </div>
      <div className="grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto] items-center gap-2 sm:ms-auto sm:flex sm:w-auto">
        <Input type="date" className="h-8 min-w-0 tabular-nums sm:w-[9.5rem]" value={from} max={to} onChange={(e) => e.target.value && setRange(e.target.value, to)} aria-label="From" />
        <span className="text-sm text-muted-foreground">to</span>
        <Input type="date" className="h-8 min-w-0 tabular-nums sm:w-[9.5rem]" value={to} min={from} onChange={(e) => e.target.value && setRange(from, e.target.value)} aria-label="To" />
        <Button size="sm" variant="outline" onClick={() => window.print()} aria-label="Print"><PrinterIcon /><span className="hidden sm:inline">Print</span></Button>
      </div>
    </div>
  );

  return (
    <Frame sub="Admin Panel" groups={groups} footer={footer} crumbs={[{ title: 'Admin Panel', href: `/admin${q}` }, { title }]} top={top} user={user} onLogout={onLogout}
      actions={<Badge className="mr-1 gap-1 border-transparent bg-primary px-2.5 py-1 text-primary-foreground"><ShieldCheckIcon className="size-3.5" />Admin</Badge>}>
      <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-6">{children}</div>
    </Frame>
  );
}
