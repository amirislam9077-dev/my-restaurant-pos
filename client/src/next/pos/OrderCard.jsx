import { Link } from 'react-router-dom';
import { CalendarIcon, ClockIcon, MapPinIcon, PhoneIcon, PrinterIcon, RepeatIcon, StickyNoteIcon, UserIcon, UserRoundIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

import { ORDER_TYPES, money, nextActions, orderCode } from '../../orderTypes';
import { StatusBadge } from './parts.jsx';

// Kasirku uses lucide icons, not emoji: "💰 Receive Payment" → "Receive Payment"
export const noEmoji = (text) => text.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '');

// One order, as a Kasirku admin order card (pages/admin/orders/index.tsx): title + status badge, customer,
// items, total, action buttons. Same buttons and actions as the old components/OrderCard.jsx.
// isNew: the list's single latest order (newestOrderId) · flat: inside a table card (no own border)
export default function OrderCard({ order, onStatus, onReorder, isNew, flat }) {
  const type = ORDER_TYPES[order.order_type];
  const created = new Date(order.created_at);
  const otherDay = created.toDateString() !== new Date().toDateString(); // numbers restart daily
  return (
    <Card
      className={cn(
        'gap-3 py-4',
        flat && 'shadow-none',
        isNew && 'ring-2 ring-status-good',
        order.status === 'cancelled' && 'opacity-70',
      )}
    >
      <CardHeader className="gap-1 px-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            {/* Dine-in cards sit under their table, so only the order number is needed */}
            {order.order_type === 'dine_in' ? `Order ${orderCode(order)}` : `${type.label} · ${orderCode(order)}`}
            {isNew && <Badge className="border-transparent bg-status-good text-white">New</Badge>}
          </CardTitle>
          <StatusBadge order={order} />
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><ClockIcon className="size-3" />{created.toLocaleTimeString()}</span>
          {otherDay && (
            <span className="flex items-center gap-1 font-medium text-status-critical">
              <CalendarIcon className="size-3" />{created.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
            </span>
          )}
          {order.waiter_name && <span className="flex items-center gap-1"><UserRoundIcon className="size-3" />{order.waiter_name}</span>}
        </div>
      </CardHeader>

      <CardContent className="space-y-3 px-4">
        {order.customer_name && (
          <div className="space-y-1 rounded-md bg-muted/60 px-3 py-2 text-sm">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="flex items-center gap-1.5 font-medium"><UserIcon className="size-3.5" />{order.customer_name}</span>
              {order.customer_phone && <span className="flex items-center gap-1.5 text-muted-foreground"><PhoneIcon className="size-3.5" />{order.customer_phone}</span>}
            </div>
            {order.address && <div className="flex items-start gap-1.5 text-muted-foreground"><MapPinIcon className="mt-0.5 size-3.5 shrink-0" />{order.address}</div>}
          </div>
        )}
        <ul className="space-y-1 text-sm">
          {order.items.map((i, idx) => (
            <li key={idx} className="flex justify-between gap-3">
              <span>{i.name} <span className="text-muted-foreground">× {i.qty}</span></span>
              <span className="tabular-nums">{money(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        {order.note && (
          <p className="flex items-start gap-1.5 rounded-md border border-dashed px-3 py-2 text-sm">
            <StickyNoteIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />{order.note}
          </p>
        )}
        <div className="flex items-center justify-between border-t pt-2 font-semibold">
          <span>Total</span>
          <span className="tabular-nums">{money(order.total)}</span>
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap gap-2 px-4">
        {nextActions(order).map(([s, label]) => (
          <Button
            key={s}
            size="sm"
            variant={s === 'cancelled' ? 'outline' : 'default'}
            className={cn('flex-1', s === 'cancelled' && 'text-destructive hover:text-destructive')}
            onClick={() => onStatus(order.id, s)}
          >
            {noEmoji(label)}
          </Button>
        ))}
        <Button asChild size="sm" variant="outline">
          <Link to={`/bill/order/${order.id}?print=both`}><PrinterIcon />Print</Link>
        </Button>
        {onReorder && (
          <Button size="sm" variant="secondary" className="w-full" onClick={() => onReorder(order)}>
            <RepeatIcon />Reorder
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
