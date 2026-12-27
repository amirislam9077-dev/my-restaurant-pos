import { ClipboardListIcon, SendIcon, ShoppingCartIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

import { money, orderCode } from '../../orderTypes';
import { useTablePage } from '../../pages/TablePage';
import { Notice } from '../manage/MenuManager.jsx';
import MenuGrid from '../pos/MenuGrid.jsx';
import { StatusBadge } from '../pos/parts.jsx';
import { CartLines, CustomerHeader, MobileCartBar, scrollToId } from './parts.jsx';

// QR table menu in the new design (Kasirku customer menu + order status); same ordering as pages/TablePage.jsx
export default function TablePage() {
  const { id, menu, cart, setCart, note, setNote, orders, msg, busy, placeOrder, runningTotal } = useTablePage();
  const count = Object.values(cart).reduce((s, q) => s + q, 0);
  const total = menu.reduce((s, m) => s + (cart[m.id] ? m.price * cart[m.id] : 0), 0);

  const send = async () => {
    if (await placeOrder()) scrollToId('status');
  };

  return (
    <div className="min-h-svh bg-background pb-24 lg:pb-0">
      <CustomerHeader name="My Restaurant" sub={`Table ${id} · Menu`} count={count} onCart={() => scrollToId('cart')}
        onLogo={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div className="flex min-w-0 flex-col gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Table {id}</h1>
            <p className="text-muted-foreground">Menu se items chunein aur order bhejein. Waiter aap ki table par laayega.</p>
          </div>
          <MenuGrid menu={menu} cart={cart} setCart={setCart} />
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto">
          <Card id="cart" className="scroll-mt-20 gap-4">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2"><ShoppingCartIcon className="size-5" />Your Order</CardTitle>
              <span className="text-sm text-muted-foreground tabular-nums">{count} items</span>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <CartLines menu={menu} cart={cart} setCart={setCart} />
              {count > 0 && (
                <div className="flex items-center justify-between border-t pt-3 text-lg font-semibold">
                  <span>Total</span><span className="tabular-nums">{money(total)}</span>
                </div>
              )}
              <Textarea placeholder="Note (e.g. kam mirch)" value={note} onChange={(e) => setNote(e.target.value)} />
              <Button size="lg" disabled={!count || busy} onClick={send}>
                <SendIcon />{busy ? 'Bhej rahe hain…' : 'Place Order'}
              </Button>
              <Notice text={msg} />
            </CardContent>
          </Card>

          {orders.length > 0 && (
            <Card id="status" className="scroll-mt-20 gap-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><ClipboardListIcon className="size-5" />Order Status</CardTitle>
                <CardDescription>Har 5 second mein khud update hota hai</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {orders.map((o) => (
                  <div key={o.id} className="rounded-lg border p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{orderCode(o)}</span>
                      <StatusBadge order={o} />
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</p>
                  </div>
                ))}
                <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2.5 font-semibold">
                  <span>Table bill so far</span><span className="tabular-nums">{money(runningTotal)}</span>
                </div>
              </CardContent>
            </Card>
          )}
        </aside>
      </main>

      <MobileCartBar count={count} total={total} label="Order bhejein" />
    </div>
  );
}
