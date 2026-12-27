import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  BikeIcon, CheckCircle2Icon, LayoutDashboardIcon, ChevronLeftIcon, ChevronRightIcon, CreditCardIcon, MailIcon, PhoneIcon, ReceiptTextIcon,
  ShoppingBagIcon, SmartphoneIcon, StoreIcon, WalletIcon,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

import { money, statusText } from '../../orderTypes';
import { CITIES, DELIVERY_FEE, PAYMENTS, SLIDES, useOnlineOrder } from '../../hooks/useOnlineOrder';
import { Notice } from '../manage/MenuManager.jsx';
import MenuGrid from '../pos/MenuGrid.jsx';
import { CartLines, CustomerHeader, MobileCartBar, scrollToId } from './parts.jsx';

const ORDER_TYPES = [['Home Delivery', BikeIcon, money(DELIVERY_FEE)], ['Takeaway', StoreIcon, 'Free']];
const PAY_ICONS = { 'Cash on Delivery': WalletIcon, 'Debit / Credit Card': CreditCardIcon, 'JazzCash / Easypaisa': SmartphoneIcon };

// A choice shown as a card with an icon (order type, payment); selected = blue border like the menu cards
function Choice({ active, icon: Icon, title, sub, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={cn('flex w-full items-center gap-2.5 rounded-lg border p-2 text-left transition-colors hover:bg-accent',
        active && 'border-primary bg-primary/[0.06] ring-1 ring-primary hover:bg-primary/[0.06]')}>
      <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-md bg-muted', active && 'bg-primary text-primary-foreground')}>
        <Icon className="size-4" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm leading-tight font-medium">{title}</span>
        {sub && <span className="block text-[11px] leading-tight text-muted-foreground">{sub}</span>}
      </span>
    </button>
  );
}

const Step = ({ n, children }) => (
  <p className="flex items-center gap-2 pt-1 text-sm font-semibold">
    <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">{n}</span>{children}
  </p>
);

const Field = ({ id, label, children }) => (
  <div className="grid gap-1"><Label htmlFor={id} className="text-xs">{label}</Label>{children}</div>
);

// Big picture slider at the top (same slides as the old website), Kasirku card look.
// Wide screens: text over the darkened picture. Phones: the whole picture (1920 × 900) with the text below it,
// as on the old website. The pictures cross-fade; the old slide's text goes first, so two texts never overlap.
function Hero() {
  const [i, setI] = useState(0);
  const touchX = useRef(null);
  useEffect(() => {
    const t = setTimeout(() => setI((n) => (n + 1) % SLIDES.length), 5000);
    return () => clearTimeout(t);
  }, [i]);
  const go = (d) => setI((n) => (n + d + SLIDES.length) % SLIDES.length);
  // swipe left / right on phones
  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };
  return (
    <section id="top" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
      className="relative mx-auto mt-4 grid max-w-7xl overflow-hidden bg-neutral-900 sm:h-[420px] sm:w-[calc(100%-2rem)] sm:rounded-xl">
      {SLIDES.map((s, n) => (
        <div key={s.tag} aria-hidden={n !== i}
          className={cn('relative col-start-1 row-start-1 transition-opacity duration-700 sm:absolute sm:inset-0', n === i ? 'opacity-100' : 'pointer-events-none opacity-0')}>
          <img src={s.img} alt="" className="block aspect-[1920/900] w-full object-cover sm:absolute sm:inset-0 sm:aspect-auto sm:h-full" />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-black/85 via-black/55 to-black/10 sm:block" />
          <div className={cn('relative flex max-w-xl flex-col gap-2.5 px-4 pt-4 pb-12 text-white transition-opacity sm:h-full sm:justify-center sm:gap-3 sm:px-12 sm:pb-0',
            n === i ? 'opacity-100 delay-300 duration-500' : 'opacity-0 duration-200')}>
            <Badge className="w-fit border-transparent bg-primary text-primary-foreground">{s.tag}</Badge>
            <h1 className="text-[1.75rem] leading-tight font-bold sm:text-5xl">{s.title}<br /><span className="text-white/75">{s.red}</span></h1>
            <p className="text-sm text-white/80 sm:text-base">{s.text}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button size="lg" onClick={() => scrollToId('menu')}><ShoppingBagIcon />Order Now</Button>
              <Button size="lg" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white" onClick={() => scrollToId('menu')}>View Menu</Button>
            </div>
          </div>
        </div>
      ))}
      <Button size="icon" variant="outline" aria-label="Previous" className="absolute top-[calc(100vw*900/1920/2)] left-2 size-8 -translate-y-1/2 rounded-full border-white/30 bg-black/40 text-white hover:bg-black/60 hover:text-white sm:top-1/2 sm:left-3 sm:size-9" onClick={() => go(-1)}><ChevronLeftIcon /></Button>
      <Button size="icon" variant="outline" aria-label="Next" className="absolute top-[calc(100vw*900/1920/2)] right-2 size-8 -translate-y-1/2 rounded-full border-white/30 bg-black/40 text-white hover:bg-black/60 hover:text-white sm:top-1/2 sm:right-3 sm:size-9" onClick={() => go(1)}><ChevronRightIcon /></Button>
      <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
        {SLIDES.map((s, n) => (
          <button key={s.tag} aria-label={`Slide ${n + 1}`} onClick={() => setI(n)}
            className={cn('h-2 rounded-full bg-white/50 transition-all', n === i ? 'w-6 bg-white' : 'w-2')} />
        ))}
      </div>
    </section>
  );
}

// Website frame: small contact line, sticky header, footer (same contact details as the old website)
function Site({ count, onLeave, children }) {
  const go = (id) => {
    if (onLeave) onLeave();
    setTimeout(() => (id === 'top' ? window.scrollTo({ top: 0, behavior: 'smooth' }) : scrollToId(id)), onLeave ? 60 : 0);
  };
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <div className="no-print border-b bg-muted/50 text-xs text-muted-foreground">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-x-5 gap-y-1 px-4 py-1.5">
          <span className="flex items-center gap-1.5"><PhoneIcon className="size-3.5" />0317-1111532</span>
          <span className="flex items-center gap-1.5"><MailIcon className="size-3.5" />support@cfcpakistan.com</span>
          {/* phones: the header has no room, so the Admin link sits in this line */}
          <Link to="/" className="ml-auto flex items-center gap-1.5 font-medium text-foreground hover:underline md:hidden"><LayoutDashboardIcon className="size-3.5" />Admin</Link>
        </div>
      </div>
      <CustomerHeader name="My Restaurant" sub="Finger lickin' good" count={count} onLogo={() => go('top')} onCart={() => go(count ? 'cart' : 'menu')}>
        <nav className="hidden items-center gap-1 md:flex">
          <Button variant="ghost" onClick={() => go('top')}>Home</Button>
          <Button variant="ghost" onClick={() => go('menu')}>Menu</Button>
          {/* restaurant staff: the POS (asks for login if needed); reports are in its sidebar */}
          <Button variant="ghost" asChild><Link to="/"><LayoutDashboardIcon />Admin</Link></Button>
        </nav>
      </CustomerHeader>
      <div className="flex-1">{children}</div>
      <footer className="border-t py-6 text-center text-sm text-muted-foreground">© My Restaurant · Finger lickin' good</footer>
    </div>
  );
}

// Customer website in the new design (Kasirku customer menu, checkout and order status pages);
// same order, fields and checks as pages/OnlineOrder.jsx (useOnlineOrder)
export default function OnlineOrder() {
  const { menu, cart, setCart, orderType, setOrderType, payment, setPayment, form, set, msg, busy, done, setDone, tracked, delivery, lines, subtotal, fee, pieces, placeOrder } = useOnlineOrder();

  if (done) {
    const status = tracked && tracked.status !== 'paid' && statusText({ ...tracked, order_type: 'online', address: done.address || '' });
    return (
      <Site count={0} onLeave={() => setDone(null)}>
        <main className="mx-auto max-w-xl px-4 py-10">
          <Card className="gap-5">
            <CardHeader className="items-center text-center">
              <CheckCircle2Icon className="mx-auto size-14 text-status-good" />
              <CardTitle className="text-2xl">Thank You, {done.name}!</CardTitle>
              <CardDescription>Aapka order restaurant ko mil gaya hai.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {status && (
                <div className="flex items-center justify-between rounded-lg border px-4 py-3 text-sm">
                  <span className="text-muted-foreground">Status</span><Badge variant="secondary">{status}</Badge>
                </div>
              )}
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg bg-muted/60 p-4 text-sm">
                <dt className="text-muted-foreground">Order Number</dt><dd className="text-right font-semibold">{done.code}</dd>
                <dt className="text-muted-foreground">Order Type</dt><dd className="text-right font-medium">{done.type}</dd>
                <dt className="text-muted-foreground">Payment</dt><dd className="text-right font-medium">{done.payment}</dd>
                <dt className="text-muted-foreground">Grand Total</dt><dd className="text-right font-semibold tabular-nums">{money(done.total)}</dd>
                {done.address && <><dt className="text-muted-foreground">Deliver To</dt><dd className="text-right font-medium">{done.address}</dd></>}
              </dl>
              <p className="text-center text-sm text-muted-foreground">
                Contact: <b className="text-foreground">{done.phone}{done.email && ` / ${done.email}`}</b><br />
                Estimated time: <b className="text-foreground">{done.type === 'Home Delivery' ? '30-45 minutes' : '15 minutes'}</b>
              </p>
              <Button size="lg" onClick={() => setDone(null)}><ShoppingBagIcon />Naya Order</Button>
            </CardContent>
          </Card>
        </main>
      </Site>
    );
  }

  return (
    <Site count={pieces}>
      {/* wide screens: room on the right for the Order Summary box fixed in the bottom-right corner */}
      <div className={cn('pb-24 transition-[padding] duration-300 lg:pb-0', pieces > 0 && 'lg:pr-[316px]')}>
        <Hero />

        <section id="menu" className="mx-auto max-w-7xl scroll-mt-16 px-4 py-8">
          <div className="mb-6 text-center">
            <Badge variant="secondary">EXPLORE</Badge>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">Our Menu</h2>
            <p className="text-muted-foreground">From crispy chicken to refreshing drinks — there's something for everyone</p>
          </div>

          {/* the Order Summary comes in on the right only once something is in the cart; until then the menu uses the full width.
              Wide screens: a 300px box fixed in the bottom-right corner of the window (the page leaves room for it);
              its title and Place Order stay visible, only the form between them scrolls. Phones: below the menu. */}
          <div className="grid grid-cols-1 gap-6">
            <MenuGrid menu={menu} cart={cart} setCart={setCart} />

            {pieces > 0 && (
            <Card id="cart" className="scroll-mt-20 gap-0 overflow-hidden py-0 animate-in fade-in slide-in-from-right-4 duration-300 lg:fixed lg:right-3 lg:bottom-3 lg:z-30 lg:w-[300px] lg:shadow-lg">
              <form className="flex flex-col lg:max-h-[calc(100svh-7.5rem)]" onSubmit={placeOrder} noValidate>
                <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
                  <h3 className="flex items-center gap-2 font-semibold"><ReceiptTextIcon className="size-4" />Order Summary</h3>
                  <span className="text-xs text-muted-foreground">{lines.length} items · {pieces} pcs</span>
                </div>

                <div className="flex min-h-0 flex-1 flex-col gap-2.5 px-4 py-3 lg:overflow-y-auto lg:[scrollbar-width:thin]">
                  <CartLines menu={menu} cart={cart} setCart={setCart} compact />

                  <Step n={1}>Order Type</Step>
                  <div className="grid grid-cols-2 gap-2">
                    {ORDER_TYPES.map(([t, Icon, sub]) => (
                      <Choice key={t} active={orderType === t} icon={Icon} title={t} sub={sub} onClick={() => setOrderType(t)} />
                    ))}
                  </div>

                  <Step n={2}>Your Details</Step>
                  <Field id="co-name" label="Full Name *">
                    <Input id="co-name" autoComplete="name" value={form.customer_name} onChange={set('customer_name')} />
                  </Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field id="co-phone" label="Phone *">
                      <Input id="co-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="03XX-XXXXXXX" value={form.customer_phone} onChange={set('customer_phone')} />
                    </Field>
                    <Field id="co-email" label="Email">
                      <Input id="co-email" type="email" inputMode="email" autoComplete="email" placeholder="Optional" value={form.customer_email} onChange={set('customer_email')} />
                    </Field>
                  </div>

                  {delivery && (
                    <>
                      <Step n={3}>Delivery Address</Step>
                      <Field id="co-street" label="Street Address *">
                        <Input id="co-street" autoComplete="street-address" placeholder="House #, Street, Block" value={form.street} onChange={set('street')} />
                      </Field>
                      <div className="grid grid-cols-2 gap-2">
                        <Field id="co-area" label="Area *">
                          <Input id="co-area" value={form.area} onChange={set('area')} />
                        </Field>
                        <Field id="co-city" label="City">
                          <Select value={form.city} onValueChange={(v) => set('city')({ target: { value: v } })}>
                            <SelectTrigger id="co-city" className="w-full"><SelectValue /></SelectTrigger>
                            <SelectContent>{CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                          </Select>
                        </Field>
                      </div>
                      <Field id="co-landmark" label="Nearest Landmark (optional)">
                        <Input id="co-landmark" value={form.landmark} onChange={set('landmark')} />
                      </Field>
                    </>
                  )}

                  <Step n={delivery ? 4 : 3}>Payment Method</Step>
                  <div className="grid gap-1.5">
                    {PAYMENTS.map(([p]) => (
                      <Choice key={p} active={payment === p} icon={PAY_ICONS[p] || WalletIcon} title={p} onClick={() => setPayment(p)} />
                    ))}
                  </div>
                  <Field id="co-notes" label="Special Instructions">
                    <Textarea id="co-notes" rows={2} className="min-h-14" placeholder="e.g. extra ketchup" value={form.notes} onChange={set('notes')} />
                  </Field>
                </div>

                {/* totals + Place Order: always visible at the bottom of the box */}
                <div className="flex flex-col gap-2 border-t bg-muted/40 px-4 py-3">
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="tabular-nums">{money(subtotal)}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Delivery Fee</span><span className="tabular-nums">{fee ? money(fee) : 'Free'}</span></div>
                    <div className="flex justify-between pt-1 text-base font-semibold"><span>Grand Total</span><span className="tabular-nums">{money(subtotal + fee)}</span></div>
                  </div>
                  <Notice text={msg.replace(/^⚠️\s*/u, '')} />
                  <Button type="submit" className="h-10" disabled={!lines.length || busy}>
                    <CheckCircle2Icon />{busy ? 'Order bhej rahe hain…' : `Place Order · ${money(subtotal + fee)}`}
                  </Button>
                </div>
              </form>
            </Card>
            )}
          </div>
        </section>
      </div>
      <MobileCartBar count={pieces} total={subtotal + fee} label="Checkout" />
    </Site>
  );
}
