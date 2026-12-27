import { MinusIcon, PlusIcon, ShoppingCartIcon, Trash2Icon, UtensilsCrossedIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AppearanceToggleDropdown } from '@/components/shell';

import { money } from '../../orderTypes';

// Pieces shared by the customer pages in the new design, from Kasirku's customer menu (pages/customer/index.tsx):
// sticky blurred header with the name and a cart button, cart lines with − n + and a total.

export const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

// Sticky header: logo + name, one line under it, then theme button and cart button (count badge)
export function CustomerHeader({ name, sub, count = 0, onLogo, onCart, children }) {
  return (
    <header className="no-print sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <button type="button" onClick={onLogo} className="flex min-w-0 items-center gap-3 text-left">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-black dark:bg-white">
            <UtensilsCrossedIcon className="size-5 text-white dark:text-black" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-lg leading-tight font-bold">{name}</span>
            {sub && <span className="block truncate text-sm text-muted-foreground">{sub}</span>}
          </span>
        </button>
        <div className="ml-auto flex items-center gap-2">
          {children}
          <AppearanceToggleDropdown />
          {onCart && (
            <Button className="relative" onClick={onCart} aria-label={`Cart, ${count} items`}>
              <ShoppingCartIcon />
              <span className="hidden sm:inline">Cart</span>
              {count > 0 && (
                <Badge className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full border-2 border-background bg-status-critical p-0 text-[11px] text-white tabular-nums">
                  {count}
                </Badge>
              )}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

// Cart lines: name, price each, − n + and remove (Kasirku's cart dialog rows)
// compact: for a narrow box: name + amount on one line, the - qty + buttons under it
export function CartLines({ menu, cart, setCart, empty = 'Menu se items add karein', compact = false }) {
  const lines = menu.filter((m) => cart[m.id]);
  const change = (id, d) => setCart((c) => {
    const qty = (c[id] || 0) + d;
    const next = { ...c };
    if (qty > 0) next[id] = qty; else delete next[id];
    return next;
  });
  if (!lines.length) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-6 text-center text-sm text-muted-foreground">
        <ShoppingCartIcon className="size-8" />{empty}
      </div>
    );
  }
  if (compact) {
    return (
      <ul className="divide-y">
        {lines.map((m) => (
          <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 py-2">
            <p className="truncate text-sm font-medium" title={m.name}>{m.name}</p>
            <span className="text-right text-sm font-semibold tabular-nums">{money(m.price * cart[m.id])}</span>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon" className="size-6" aria-label={`Kam karein: ${m.name}`} onClick={() => change(m.id, -1)}><MinusIcon /></Button>
              <span className="w-6 text-center text-sm font-medium tabular-nums">{cart[m.id]}</span>
              <Button variant="outline" size="icon" className="size-6" aria-label={`Aur add karein: ${m.name}`} onClick={() => change(m.id, 1)}><PlusIcon /></Button>
              <span className="ml-1 text-xs text-muted-foreground tabular-nums">× {money(m.price)}</span>
            </div>
            <Button variant="ghost" size="icon" className="size-6 justify-self-end text-muted-foreground hover:text-destructive" aria-label={`Hatayein: ${m.name}`} onClick={() => change(m.id, -cart[m.id])}><Trash2Icon /></Button>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="divide-y">
      {lines.map((m) => (
        <li key={m.id} className="flex items-center gap-2 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="text-sm leading-snug font-medium break-words">{m.name}</p>
            <p className="text-xs text-muted-foreground tabular-nums">{money(m.price)}</p>
          </div>
          <Button variant="outline" size="icon" className="size-7" aria-label={`Kam karein: ${m.name}`} onClick={() => change(m.id, -1)}><MinusIcon /></Button>
          <span className="w-6 text-center text-sm font-medium tabular-nums">{cart[m.id]}</span>
          <Button variant="outline" size="icon" className="size-7" aria-label={`Aur add karein: ${m.name}`} onClick={() => change(m.id, 1)}><PlusIcon /></Button>
          <span className="w-20 text-right text-sm font-semibold tabular-nums">{money(m.price * cart[m.id])}</span>
          <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-destructive" aria-label={`Hatayein: ${m.name}`} onClick={() => change(m.id, -cart[m.id])}><Trash2Icon /></Button>
        </li>
      ))}
    </ul>
  );
}

// Phone: a bar fixed at the bottom with the count and total, taps to the cart (the old CartBar, Kasirku style)
export function MobileCartBar({ count, total, label = 'Cart dekhein', targetId = 'cart' }) {
  if (!count) return null;
  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
      <Button className="h-12 w-full justify-between text-base" onClick={() => scrollToId(targetId)}>
        <span className="flex items-center gap-2"><ShoppingCartIcon />{count} items · <span className="tabular-nums">{money(total)}</span></span>
        <span>{label} →</span>
      </Button>
    </div>
  );
}
