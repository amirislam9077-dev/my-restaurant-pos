import { useState } from 'react';
import { CheckIcon, ImageIcon, MinusIcon, PlusIcon, SearchIcon, Trash2Icon, UtensilsCrossedIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

import { useMenuPicker } from '../../components/MenuPicker';
import { money } from '../../orderTypes';
import { Empty } from './parts.jsx';

// Item photo like Kasirku's product card: the picture, or a grey box with an image icon
export function ItemPhoto({ item, className }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className={cn('relative overflow-hidden bg-muted', className)}>
      {item.image && !broken
        ? <img src={item.image} alt={item.name} loading="lazy" className="h-full w-full object-cover" onError={() => setBroken(true)} />
        : <div className="flex h-full w-full items-center justify-center"><ImageIcon className="size-8 text-muted-foreground" /></div>}
    </div>
  );
}

// The picture menu in the new design, from Kasirku's customer menu (pages/customer/index.tsx):
// search box, category filter, product cards with photo, price and an Add / − n + control.
// Same search, categories and cart rules as the old MenuPicker (useMenuPicker). cart = { [menuItemId]: qty }
export default function MenuGrid({ menu, cart, setCart }) {
  const { search, setSearch, category, setCategory, change, categories, shown, sections } = useMenuPicker(menu, setCart);

  const card = (m) => {
    const qty = cart[m.id] || 0;
    const off = m.old_price > m.price ? Math.round((1 - m.price / m.old_price) * 100) : 0;
    return (
      <Card
        key={m.id}
        // In the cart: thin green border + soft green glow and tint (matches the green prices), not a thick white ring
        className={cn('cursor-pointer gap-0 overflow-hidden py-0 transition-[box-shadow,border-color,background-color] hover:shadow-md',
          qty > 0 && 'border-status-good bg-status-good/[0.04] shadow-[0_0_0_3px_color-mix(in_oklab,var(--status-good)_18%,transparent)] hover:shadow-[0_0_0_3px_color-mix(in_oklab,var(--status-good)_18%,transparent)]')}
        onClick={() => change(m.id, 1)}
      >
        <div className="relative">
          <ItemPhoto item={m} className="aspect-video" />
          {off > 0 && <Badge variant="destructive" className="absolute top-2 left-2">-{off}%</Badge>}
          {qty > 0 && (
            <Badge className="absolute top-2 right-2 gap-1 rounded-full border-transparent bg-status-good px-2 py-0.5 text-xs font-semibold text-white tabular-nums shadow-sm">
              <CheckIcon className="size-3" strokeWidth={3} />{qty}
            </Badge>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1 p-3">
          <h3 className="leading-snug font-medium">{m.name}</h3>
          {m.description && <p className="line-clamp-2 text-xs text-muted-foreground">{m.description}</p>}
          <div className="mt-auto flex items-baseline gap-2 pt-1">
            <span className="font-semibold tabular-nums text-status-good">{money(m.price)}</span>
            {off > 0 && <s className="text-xs text-muted-foreground tabular-nums">{money(m.old_price)}</s>}
          </div>
          <div className="pt-2" onClick={(e) => e.stopPropagation()}>
            {qty > 0 ? (
              <div className="flex items-center justify-between gap-2 rounded-lg bg-status-good/10 p-0.5">
                <Button variant="outline" size="icon" className="size-7 bg-background" aria-label={`Kam karein: ${m.name}`} onClick={() => change(m.id, -1)}>
                  <MinusIcon />
                </Button>
                <span className="flex-1 text-center text-sm font-semibold tabular-nums text-status-good">{qty}</span>
                <Button variant="outline" size="icon" className="size-7 bg-background" aria-label={`Aur add karein: ${m.name}`} onClick={() => change(m.id, 1)}>
                  <PlusIcon />
                </Button>
              </div>
            ) : (
              <Button size="sm" className="w-full" onClick={() => change(m.id, 1)}><PlusIcon />Add</Button>
            )}
          </div>
        </div>
      </Card>
    );
  };

  return (
    <section className="flex min-w-0 flex-col gap-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1 sm:max-w-sm">
          <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Menu mein search karein…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        {Object.keys(cart).length > 0 && (
          <Button variant="outline" size="icon" title="Cart khaali karein" aria-label="Cart khaali karein" onClick={() => setCart({})}>
            <Trash2Icon />
          </Button>
        )}
      </div>

      {/* Category filter: one tap per category (Kasirku uses a Select; buttons are quicker at a counter) */}
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {categories.map((c) => (
          <Button key={c} size="sm" variant={category === c ? 'default' : 'outline'} className="shrink-0" onClick={() => setCategory(c)}>
            {c}
          </Button>
        ))}
      </div>

      {sections.map((sec) => (
        <div key={sec.cat} className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">{sec.cat}</h2>
            {sec.tag && <Badge variant="secondary">{sec.tag}</Badge>}
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-4">{sec.items.map(card)}</div>
        </div>
      ))}
      {!shown.length && <Empty icon={UtensilsCrossedIcon} title="Koi item nahi mila" sub="Search ya category badal kar dekhein" />}
    </section>
  );
}
