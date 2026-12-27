import { useState } from 'react';
import {
  ChefHatIcon, CircleAlertIcon, CheckCircle2Icon, MailIcon, MinusIcon, PlusIcon, PrinterIcon, ReceiptTextIcon, RepeatIcon,
  SendIcon, ShoppingCartIcon, UserIcon, UserPlusIcon, WalletIcon, XIcon,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

import useOrderComposer, { CASH_CUSTOMER, NEW_WAITER } from '../../components/useOrderComposer';
import { money, orderCode } from '../../orderTypes';
import MenuGrid from './MenuGrid.jsx';
import PaymentDialog from './PaymentDialog.jsx';

// Whether the order message went out by WhatsApp / Email; a one-click manual send otherwise
// (same rules as the old components/NotifyStatus.jsx)
export function NotifyLinks({ notify }) {
  if (!notify) return null;
  const rows = [
    notify.whatsapp !== 'skipped' && { key: 'wa', name: 'WhatsApp', icon: SendIcon, state: notify.whatsapp, link: notify.waLink },
    notify.email !== 'skipped' && { key: 'mail', name: 'Email', icon: MailIcon, state: notify.email, link: notify.mailtoLink },
  ].filter(Boolean);
  if (!rows.length) return null;
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">Customer ko order ka message:</p>
      {rows.map((r) => (
        r.state === 'sent' || r.state === 'sending'
          ? <p key={r.key} className="flex items-center gap-2 text-sm text-status-good"><CheckCircle2Icon className="size-4" />{r.name} bhej diya</p>
          : (
            <Button key={r.key} asChild variant="outline" size="sm" className="w-full">
              <a href={r.link} target="_blank" rel="noreferrer">
                <r.icon />{r.state === 'failed' ? `${r.name} nahi gaya · dobara bhejein` : `${r.name} pe bhejein`}
              </a>
            </Button>
          )
      ))}
    </div>
  );
}

// The new-design "new order" box: Kasirku's menu cards on the left, its cart + customer information cards on the
// right (pages/admin/orders/index.tsx "Create Order" dialog), a bottom bar + sheet on phones.
// All saving, payment and print rules come from useOrderComposer, shared with the old components/OrderComposer.jsx.
// heading: the page title, put above the menu only, so the cart column starts at the top of the page
export default function OrderComposer({ type, tableId, defaultWaiterId, reorderFrom, onSaved, heading }) {
  const c = useOrderComposer({ type, tableId, defaultWaiterId, reorderFrom, onSaved });
  const { menu, cart, setCart, form, set, msg, isDineIn, isCounter, saving, itemCount, cartTotal } = c;
  const [paySnap, setPaySnap] = useState(null); // total + lines frozen when the payment box opens (the cart empties on save)

  const change = (id, delta) => setCart((old) => {
    const qty = Math.max(0, (old[id] || 0) + delta);
    const next = { ...old, [id]: qty };
    if (!qty) delete next[id];
    return next;
  });

  const startPay = () => {
    const snap = { total: cartTotal, lines: c.cartLines.join(', '), customer: form.customer_name.trim() || CASH_CUSTOMER };
    if (c.openPay()) setPaySnap(snap);
  };
  const endPay = () => { c.closePay(); setPaySnap(null); };
  const payNow = async (amount) => {
    const r = await c.save(false, true, amount);
    if (r?.busy) throw new Error('Order save ho raha hai…');
    if (r?.error) throw new Error(r.error);
  };

  // Waiter, customer and note fields (shown in the cart card, and in the sheet on phones)
  const details = (idp) => (
    <div className="grid gap-3">
      {isDineIn && (
        <div className="grid gap-1.5">
          <Label htmlFor={`${idp}-waiter`}>Waiter *</Label>
          <div className="flex gap-2">
            <Select
              value={c.waiterId}
              onValueChange={(v) => {
                if (v === NEW_WAITER) { c.setAddingWaiter(true); return; }
                c.setWaiterId(v);
                c.setMsg('');
              }}
            >
              <SelectTrigger id={`${idp}-waiter`} className="flex-1" aria-invalid={!c.waiterId && !!msg}>
                <SelectValue placeholder="Waiter select karein" />
              </SelectTrigger>
              <SelectContent>
                {c.waiters.map((w) => <SelectItem key={w.id} value={String(w.id)}>{w.name}</SelectItem>)}
                {c.waiters.length > 0 && <SelectSeparator />}
                <SelectItem value={NEW_WAITER}>Naya waiter add karein…</SelectItem>
              </SelectContent>
            </Select>
            <Button type="button" variant="outline" size="icon" title="Naya waiter" aria-label="Naya waiter" onClick={() => c.setAddingWaiter((a) => !a)}>
              <UserPlusIcon />
            </Button>
          </div>
          {c.addingWaiter && (
            <div className="flex gap-2">
              <Input
                autoFocus
                placeholder="Naye waiter ka naam"
                value={c.newWaiter}
                onChange={(e) => c.setNewWaiter(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && c.addWaiter()}
              />
              <Button type="button" onClick={c.addWaiter} disabled={!c.newWaiter.trim()}>Add</Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Band karein" onClick={() => { c.setAddingWaiter(false); c.setNewWaiter(''); }}>
                <XIcon />
              </Button>
            </div>
          )}
        </div>
      )}
      {/* Phone / WhatsApp and email get the order confirmation */}
      <div className="grid gap-1.5">
        <Label htmlFor={`${idp}-name`}>Customer{type === 'phone' ? ' *' : ''}</Label>
        <Input
          id={`${idp}-name`}
          placeholder={type === 'phone' ? 'Customer ka naam' : isDineIn ? 'Naam (optional)' : `${CASH_CUSTOMER} (ya naam likhein)`}
          value={form.customer_name}
          onChange={set('customer_name')}
        />
        {/* side by side to keep the cart column short (no scrolling at the counter) */}
        <div className="grid grid-cols-2 gap-2">
          <Input type="tel" inputMode="tel" aria-label="Phone / WhatsApp" title="Phone / WhatsApp" placeholder={type === 'phone' ? 'Phone *' : 'Phone / WhatsApp'} value={form.customer_phone} onChange={set('customer_phone')} />
          <Input type="email" inputMode="email" aria-label="Email (optional)" title="Email (optional)" placeholder="Email (optional)" value={form.customer_email} onChange={set('customer_email')} />
        </div>
      </div>
      {type === 'phone' && (
        <Textarea placeholder="Delivery address (khaali = customer khud lene aayega)" value={form.address} onChange={set('address')} className="min-h-16" />
      )}
      <Textarea placeholder={isDineIn ? 'Note (e.g. kam mirch)' : 'Note'} value={form.note} onChange={set('note')} rows={2} className="min-h-12" />
    </div>
  );

  const message = msg && (
    <p className="flex items-center gap-2 text-sm text-destructive"><CircleAlertIcon className="size-4 shrink-0" />{msg.replace(/^⚠️\s*/u, '')}</p>
  );

  const saveButtons = (stack) => (isCounter ? (
    <Button size="lg" className="w-full" disabled={!itemCount} onClick={startPay}><WalletIcon />Receive Payment</Button>
  ) : (
    <div className={cn('grid gap-2', !stack && 'sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2')}>
      <Button size="lg" disabled={!itemCount || saving} onClick={() => c.save()}>{saving ? 'Order add ho raha hai…' : 'Add Order'}</Button>
      <Button size="lg" variant="outline" disabled={!itemCount || saving} onClick={() => c.save(true)}><PrinterIcon />Add &amp; Print</Button>
    </div>
  ));

  const items = menu.filter((m) => cart[m.id]);

  return (
    <>
      <div id="composer" className="grid scroll-mt-4 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-6">
          {heading}
          <MenuGrid menu={menu} cart={cart} setCart={setCart} />
        </div>

        {/* Stays in view while the menu scrolls (taller than the screen: scrolls inside) */}
        <div id="cart" className="flex scroll-mt-4 flex-col gap-4 lg:sticky lg:top-4 lg:max-h-[calc(100svh-2rem)] lg:self-start lg:overflow-y-auto lg:pb-1">
          {c.reference && (
            <Card className="gap-3 border-dashed py-4">
              <CardHeader className="flex flex-row items-center justify-between px-4">
                <CardTitle className="flex items-center gap-2 text-sm"><RepeatIcon className="size-4" />{orderCode(c.reference)} mein pehle se</CardTitle>
                <Button variant="ghost" size="icon" className="size-7" aria-label="Hatayein" onClick={() => c.setReference(null)}><XIcon /></Button>
              </CardHeader>
              <CardContent className="space-y-2 px-4 text-sm">
                <ul className="text-muted-foreground">
                  {c.reference.items.map((i) => <li key={i.menu_item_id}>{i.name} × {i.qty}</li>)}
                </ul>
                <p className="text-xs text-muted-foreground">Sirf naye items add karein. Naye order aur print mein sirf naye items honge.</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => setCart(Object.fromEntries(c.reference.items.map((i) => [i.menu_item_id, i.qty])))}
                >
                  <RepeatIcon />Yahi sab dobara add karein
                </Button>
              </CardContent>
            </Card>
          )}

          <Card className="gap-4 py-4">
            <CardHeader className="px-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <ShoppingCartIcon className="size-4" />
                {tableId ? `Table ${tableId} · Cart` : 'Cart'}
                <span className="ml-auto text-sm font-normal text-muted-foreground tabular-nums">{itemCount} item{itemCount === 1 ? '' : 's'}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 px-4">
              {!items.length && <p className="py-2 text-center text-sm text-muted-foreground">Menu se items add karein</p>}
              {/* a long cart scrolls inside, so the total and the buttons below stay on screen */}
              <div className="-mr-2 space-y-3 overflow-y-auto pr-2 lg:max-h-[min(30svh,16rem)]">
              {items.map((m) => (
                <div key={m.id} className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{m.name}</p>
                    <p className="text-xs text-muted-foreground tabular-nums">{money(m.price)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="icon" className="size-7" aria-label={`Kam karein: ${m.name}`} onClick={() => change(m.id, -1)}><MinusIcon /></Button>
                    <span className="w-6 text-center text-sm tabular-nums">{cart[m.id]}</span>
                    <Button variant="outline" size="icon" className="size-7" aria-label={`Aur add karein: ${m.name}`} onClick={() => change(m.id, 1)}><PlusIcon /></Button>
                  </div>
                  <p className="min-w-[4.5rem] text-right text-sm font-semibold tabular-nums">{money(m.price * cart[m.id])}</p>
                </div>
              ))}
              </div>
              <div className="flex items-center justify-between border-t pt-3 text-lg font-bold">
                <span>Total</span>
                <span className="tabular-nums">{money(cartTotal)}</span>
              </div>
              {/* save / pay right under the total, so it stays on screen with the cart */}
              {saveButtons(false)}
              {message}
            </CardContent>
          </Card>

          <Card className="gap-4 py-4">
            <CardHeader className="px-4">
              <CardTitle className="flex items-center gap-2 text-base">
                {isDineIn ? <ChefHatIcon className="size-4" /> : <UserIcon className="size-4" />}
                {isDineIn ? 'Waiter & note' : 'Customer information'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 px-4">
              {details('cart')}
            </CardContent>
          </Card>

          {c.savedId && (
            <Card className="gap-3 border-status-good/50 py-4">
              <CardHeader className="flex flex-row items-center justify-between px-4">
                <CardTitle className="flex items-center gap-2 text-base text-status-good">
                  <CheckCircle2Icon className="size-4" />Order {orderCode(c.saved)} add ho gaya
                </CardTitle>
                <Button variant="ghost" size="icon" className="size-7" aria-label="Band karein" onClick={() => c.setSaved(null)}><XIcon /></Button>
              </CardHeader>
              <CardContent className="space-y-3 px-4">
                <div className="text-sm">
                  <p className="text-xs text-muted-foreground">Print mein sirf is order ke items:</p>
                  <p>{c.saved.lines.join(', ')}</p>
                </div>
                <NotifyLinks notify={c.saved.notify} />
                <Button size="lg" className="h-auto w-full flex-col gap-0 py-2" onClick={() => c.print('both')}>
                  <span className="flex items-center gap-2"><PrinterIcon />Print Both</span>
                  <span className="text-xs font-normal opacity-80">Kitchen + Customer</span>
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" onClick={() => c.print('kot')}><ChefHatIcon />Kitchen</Button>
                  <Button variant="outline" onClick={() => c.print('bill')}><ReceiptTextIcon />Customer</Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Phones: a bar at the bottom with the details sheet, the cart total and save / pay */}
      <div className="h-20 lg:hidden" aria-hidden />
      <div className="no-print fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t bg-background/95 p-3 backdrop-blur lg:hidden">
        <Button variant="outline" className={cn('h-12 max-w-[35%] flex-col gap-0 px-3', msg && !c.sheetOpen && 'border-destructive text-destructive')} onClick={() => c.setSheetOpen(true)}>
          {isDineIn ? <ChefHatIcon /> : <UserIcon />}
          <span className="w-full truncate text-xs">{c.detailsLabel}</span>
        </Button>
        <Button variant="secondary" className="h-12 flex-1 flex-col items-start gap-0" onClick={() => document.getElementById('cart')?.scrollIntoView({ behavior: 'smooth' })}>
          <span className="text-xs text-muted-foreground">{itemCount} item{itemCount === 1 ? '' : 's'}</span>
          <span className="font-bold tabular-nums">{money(cartTotal)}</span>
        </Button>
        {isCounter
          ? <Button className="h-12" disabled={!itemCount} onClick={startPay}><WalletIcon />Pay</Button>
          : <Button className="h-12" disabled={!itemCount || saving} onClick={() => c.save(true)}><PrinterIcon />Print</Button>}
      </div>

      <Sheet open={c.sheetOpen} onOpenChange={c.setSheetOpen}>
        <SheetContent side="bottom" className="max-h-[90vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{isDineIn ? `Table ${tableId} · Waiter & note` : 'Customer information'}</SheetTitle>
            <SheetDescription>{itemCount} item{itemCount === 1 ? '' : 's'} · {money(cartTotal)}</SheetDescription>
          </SheetHeader>
          <div className="space-y-3 px-4">
            {details('sheet')}
            {message}
          </div>
          <SheetFooter className="grid grid-cols-2">
            <Button variant="outline" onClick={() => { c.setSheetOpen(false); c.setMsg(''); }}>Done</Button>
            {isCounter
              ? <Button disabled={!itemCount} onClick={startPay}><WalletIcon />Receive Payment</Button>
              : <Button disabled={!itemCount || saving} onClick={() => c.save(true)}><PrinterIcon />{saving ? '…' : 'Order & Print'}</Button>}
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {c.payOpen && paySnap && (
        <PaymentDialog
          title={c.paidOrder ? orderCode(c.paidOrder) : 'Takeaway'}
          subtitle={paySnap.lines}
          customer={paySnap.customer}
          total={paySnap.total}
          onConfirm={payNow}
          onClose={endPay}
          done={c.paidOrder && { label: 'Print', onClick: () => c.printOrder(c.paidOrder.id, 'both') }}
          extra={c.paidOrder && (
            <>
              <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
                Order <b className="text-foreground">Paid · serve baaki</b> mein hai. Khana dene ke baad wahan <b className="text-foreground">Mark Served</b> dabayein.
              </p>
              <NotifyLinks notify={c.paidOrder.notify} />
            </>
          )}
          doneText="Naya Order"
        />
      )}
    </>
  );
}
