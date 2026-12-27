import { CheckCircle2Icon, GlobeIcon, HourglassIcon, SigmaIcon } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import { useOnlineOrders } from '../../pages/admin/OnlineOrders';
import { money, orderCode } from '../../orderTypes';
import { time } from '../../components/TodaySale';
import OrderCard from './OrderCard.jsx';
import { Empty, PageHeading, SectionTitle, StatCard } from './parts.jsx';

// Website orders in the new design: Kasirku stat cards, order cards, and a Kasirku table of today's paid ones.
// Same data as pages/admin/OnlineOrders.jsx (useOnlineOrders).
export default function OnlineOrders() {
  const { list, newestId, setStatus, done, doneTotal, pendingTotal } = useOnlineOrders();

  return (
    <>
      <PageHeading title="Online orders" sub={<>Website ke <b>/online</b> page se aane wale orders yahan dikhte hain</>} />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Aaj ki online sale (paid)" value={money(doneTotal)} sub={`${done ? done.length : '…'} orders paid`} icon={CheckCircle2Icon} tone="good" />
        <StatCard title="Pending orders" value={money(pendingTotal)} sub={`${list.length} orders abhi paid nahi`} icon={HourglassIcon} tone="warning" />
        <StatCard title="Aaj total (paid + pending)" value={money(doneTotal + pendingTotal)} sub={`${(done?.length || 0) + list.length} orders`} icon={SigmaIcon} />
      </div>

      <section className="flex flex-col gap-4">
        <SectionTitle count={list.length}>Pending orders</SectionTitle>
        {!list.length && <Empty icon={GlobeIcon} title="Abhi koi pending online order nahi" />}
        <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((o) => <OrderCard key={o.id} order={o} onStatus={setStatus} isNew={o.id === newestId} />)}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <SectionTitle count={done ? done.length : '…'}>Aaj complete hue</SectionTitle>
        {!done && <p className="text-sm text-muted-foreground">Loading…</p>}
        {done && !done.length && <Empty icon={CheckCircle2Icon} title="Aaj koi online order complete nahi hua" />}
        {done?.length > 0 && (
          <Card className="py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {done.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-medium">{orderCode(o)}</TableCell>
                    <TableCell className="tabular-nums">{time(o.paid_at)}</TableCell>
                    <TableCell>{o.customer_name || 'Customer'}</TableCell>
                    <TableCell className="tabular-nums">{o.customer_phone || '—'}</TableCell>
                    <TableCell className="max-w-72 truncate text-muted-foreground">{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{money(o.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={5}>Total ({done.length} orders)</TableCell>
                  <TableCell className="text-right tabular-nums">{money(doneTotal)}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </Card>
        )}
      </section>
    </>
  );
}
