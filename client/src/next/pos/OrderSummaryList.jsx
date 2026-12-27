import { useState } from 'react';
import { ClockIcon, EyeIcon, UserIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

import { money, nextActions, orderCode } from '../../orderTypes';
import OrderCard, { noEmoji } from './OrderCard.jsx';
import { StatusBadge } from './parts.jsx';

const itemsText = (order) => order.items.map((i) => `${i.name} × ${i.qty}`).join(', ');
const who = (o) => (o.table_id ? `Table ${o.table_id}` : o.customer_name || (o.order_type === 'takeaway' ? 'Cash Customer' : '-'));

// Orders as small separate summary cards (owner: short summary, each order on its own, not full width):
// number + status, customer + time, items in one line, total, the main action and Detail.
// Detail opens the full OrderCard (cancel, print, reorder) in a dialog.
export default function OrderSummaryList({ orders, onStatus, onReorder, newestId }) {
  const [openId, setOpenId] = useState(null);
  const opened = orders.find((o) => o.id === openId); // gone from the list (served / paid) = dialog closes

  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {orders.map((o) => {
          const main = nextActions(o).find(([s]) => s !== 'cancelled');
          const isNew = o.id === newestId;
          const time = new Date(o.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
          return (
            <Card key={o.id} className={cn('gap-2 px-3 py-3', isNew && 'border-status-good')}>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <span className="text-base font-semibold">{orderCode(o)}</span>
                  {isNew && <Badge className="border-transparent bg-status-good text-white">New</Badge>}
                </span>
                <StatusBadge order={o} />
              </div>
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="flex min-w-0 items-center gap-1.5 font-medium"><UserIcon className="size-3.5 shrink-0 text-muted-foreground" /><span className="truncate">{who(o)}</span></span>
                <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground"><ClockIcon className="size-3" />{time}</span>
              </div>
              <p className="truncate text-xs text-muted-foreground" title={itemsText(o)}>{itemsText(o)}</p>
              <div className="mt-1 flex items-center gap-2 border-t pt-2">
                <span className="mr-auto font-semibold tabular-nums">{money(o.total)}</span>
                {main && <Button size="sm" className="h-8" onClick={() => onStatus(o.id, main[0])}>{noEmoji(main[1])}</Button>}
                <Button size="sm" variant="outline" className="h-8" onClick={() => setOpenId(o.id)}><EyeIcon />Detail</Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!opened} onOpenChange={(v) => !v && setOpenId(null)}>
        <DialogContent className="max-h-[90svh] overflow-y-auto p-0 pt-10 sm:max-w-md [&>div]:rounded-none [&>div]:border-0">
          <DialogHeader className="sr-only">
            <DialogTitle>Order {opened && orderCode(opened)}</DialogTitle>
            <DialogDescription>Order ki poori detail</DialogDescription>
          </DialogHeader>
          {opened && (
            <OrderCard order={opened} onStatus={(id, st) => { setOpenId(null); onStatus(id, st); }} flat
              onReorder={onReorder && ((o) => { setOpenId(null); onReorder(o); })} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
