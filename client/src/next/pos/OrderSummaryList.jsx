import { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon, ClockIcon, UserIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

import { money, nextActions, orderCode } from '../../orderTypes';
import OrderCard, { noEmoji } from './OrderCard.jsx';
import { StatusBadge } from './parts.jsx';

const itemsText = (order) => order.items.map((i) => `${i.name} × ${i.qty}`).join(', ');

// Orders as short summary rows (owner: "chhota sa summary, Detail dabayein to poori detail"):
// number, status, customer, items in one line, total, the main action and a Detail button.
// Detail opens the full OrderCard (all buttons: cancel, print, reorder) right under the row.
export default function OrderSummaryList({ orders, onStatus, onReorder, newestId }) {
  const [open, setOpen] = useState(() => new Set());
  const toggle = (id) => setOpen((s) => {
    const next = new Set(s);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  return (
    <Card className="gap-0 divide-y overflow-hidden py-0">
      {orders.map((o) => {
        const isOpen = open.has(o.id);
        const main = nextActions(o).find(([s]) => s !== 'cancelled');
        const isNew = o.id === newestId;
        const time = new Date(o.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
        return (
          <div key={o.id} className={cn(isNew && 'bg-status-good/[0.06]')}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <div className="flex min-w-[7.5rem] items-center gap-2">
                <span className="font-semibold">{orderCode(o)}</span>
                {isNew && <Badge className="border-transparent bg-status-good text-white">New</Badge>}
              </div>
              <StatusBadge order={o} />
              <div className="min-w-0 flex-1 basis-48">
                <p className="flex items-center gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-1.5 font-medium"><UserIcon className="size-3.5 shrink-0 text-muted-foreground" /><span className="truncate">{o.table_id ? `Table ${o.table_id}` : o.customer_name || (o.order_type === 'takeaway' ? 'Cash Customer' : '-')}</span></span>
                  <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground"><ClockIcon className="size-3" />{time}</span>
                </p>
                <p className="truncate text-xs text-muted-foreground" title={itemsText(o)}>{itemsText(o)}</p>
              </div>
              <span className="font-semibold tabular-nums">{money(o.total)}</span>
              <div className="flex items-center gap-2">
                {main && <Button size="sm" onClick={() => onStatus(o.id, main[0])}>{noEmoji(main[1])}</Button>}
                <Button size="sm" variant="outline" aria-expanded={isOpen} onClick={() => toggle(o.id)}>
                  Detail{isOpen ? <ChevronUpIcon /> : <ChevronDownIcon />}
                </Button>
              </div>
            </div>
            {isOpen && (
              <div className="bg-muted/40 px-4 pb-4">
                <OrderCard order={o} onStatus={onStatus} onReorder={onReorder} flat />
              </div>
            )}
          </div>
        );
      })}
    </Card>
  );
}
