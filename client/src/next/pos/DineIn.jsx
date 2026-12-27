import { Link } from 'react-router-dom';
import { CheckCircle2Icon, MousePointerClickIcon, PrinterIcon, UtensilsIcon, XIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { cn } from '@/lib/utils';

import { useDineIn } from '../../pages/admin/DineIn';
import { money } from '../../orderTypes';
import OrderCard from './OrderCard.jsx';
import OrderComposer from './OrderComposer.jsx';
import { Empty, PageHeading, SectionTitle } from './parts.jsx';

// Dine-In in the new design: table buttons, the picked table's new-order box, and every table's orders as one card
// each (Kasirku card + badges). Same state and actions as the old pages/admin/DineIn.jsx (useDineIn).
export default function DineIn() {
  const { tables, reload, setStatus, payTable, selected, reorderFrom, pickTable, reorder, newestId, shown, groups } = useDineIn();

  return (
    <>
      <PageHeading title="Dine-In" sub="Restaurant ki tables aur un ke orders">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full border bg-card" />Free</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-primary" />Running</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-status-warning" />New order</span>
        </div>
      </PageHeading>

      <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-10">
        {tables.map((t) => {
          const state = t.pending_orders ? 'pending' : t.active_orders ? 'busy' : 'free';
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => pickTable(selected === t.id ? null : t.id)}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-3 shadow-xs transition-all outline-none hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50',
                state === 'free' && 'bg-card text-card-foreground',
                state === 'busy' && 'border-transparent bg-primary text-primary-foreground',
                state === 'pending' && 'border-transparent bg-status-warning text-black',
                selected === t.id && 'ring-2 ring-ring ring-offset-2 ring-offset-background',
              )}
            >
              <span className="text-2xl leading-none font-bold tabular-nums">{t.id}</span>
              <span className={cn('truncate text-[11px] tabular-nums', state === 'free' && 'text-muted-foreground')}>
                {t.pending_orders ? `${t.pending_orders} new` : t.active_orders ? money(t.running_total) : 'Free'}
              </span>
            </button>
          );
        })}
      </div>

      {selected ? (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <SectionTitle><UtensilsIcon className="size-5" />Table {selected} · New order</SectionTitle>
            <Button variant="ghost" size="sm" onClick={() => pickTable(null)}><XIcon />Close</Button>
          </div>
          <OrderComposer
            type="dine_in"
            tableId={selected}
            defaultWaiterId={shown.find((o) => o.waiter_id)?.waiter_id}
            reorderFrom={reorderFrom}
            onSaved={reload}
          />
        </section>
      ) : (
        <p className="flex items-center gap-2 rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground">
          <MousePointerClickIcon className="size-4" />Table select karein, uska menu khulega aur order add kar sakte hain
        </p>
      )}

      <section className="flex flex-col gap-4">
        <SectionTitle count={shown.length}>{selected ? `Table ${selected} orders` : 'All Dine-In orders'}</SectionTitle>
        {!shown.length && <Empty icon={UtensilsIcon} title="Koi active order nahi" sub="Table select karke naya order add karein" />}
        <div className="grid items-start gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {groups.map((g) => (
            <Card key={g.id} className="gap-4 py-4">
              <CardHeader className="flex flex-row items-center gap-3 px-4">
                <button
                  type="button"
                  className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary text-lg font-bold text-primary-foreground tabular-nums"
                  onClick={() => pickTable(g.id)}
                  title="Is table ka menu kholein"
                >
                  {g.id}
                </button>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">Table {g.id}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {g.list.length} order{g.list.length > 1 ? 's' : ''}
                    {g.waiters.length > 0 && <> · {g.waiters.join(', ')}</>}
                  </p>
                </div>
                <p className="text-lg font-bold tabular-nums">{money(g.total)}</p>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 px-4">
                <div className="grid grid-cols-2 gap-2">
                  <Button asChild variant="outline"><Link to={`/bill/table/${g.id}`}><PrinterIcon />Bill</Link></Button>
                  {g.canClose && <Button onClick={() => payTable(g.id)}><CheckCircle2Icon />Close Table</Button>}
                </div>
                {g.list.map((o) => (
                  <OrderCard key={o.id} order={o} onStatus={setStatus} onReorder={reorder} isNew={o.id === newestId} flat />
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
