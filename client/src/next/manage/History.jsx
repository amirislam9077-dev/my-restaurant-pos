import { Link } from 'react-router-dom';
import { PrinterIcon, ReceiptTextIcon, WalletIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import { useHistory } from '../../pages/admin/History';
import { ORDER_TYPES, money, orderCode } from '../../orderTypes';
import { Empty, PageHeading, StatCard } from '../pos/parts.jsx';

const hhmm = (d) => new Date(d).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

// Today's closed orders in the new design: Kasirku stat cards + table. Same data as pages/admin/History.jsx.
export default function History() {
  const { orders, list, paid, total } = useHistory();

  return (
    <>
      <PageHeading title="Today" sub="Aaj ke band hue orders (paid aur cancelled)" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard title="Today sales" value={money(total)} sub={`${paid.length} paid orders`} icon={WalletIcon} tone="good" />
        {Object.entries(ORDER_TYPES).map(([k, t]) => {
          const ofType = paid.filter((o) => o.order_type === k);
          return <StatCard key={k} title={t.label} value={money(ofType.reduce((s, o) => s + o.total, 0))} sub={`${ofType.length} orders`} />;
        })}
      </div>

      {orders === null && <p className="text-sm text-muted-foreground">Loading…</p>}
      {orders && !list.length && <Empty icon={ReceiptTextIcon} title="Aaj abhi koi order band nahi hua" />}
      {list.length > 0 && (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Table / Customer</TableHead>
                <TableHead>Waiter</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((o) => (
                <TableRow key={o.id} className={o.status === 'cancelled' ? 'text-muted-foreground' : undefined}>
                  <TableCell className="font-medium">{orderCode(o)}</TableCell>
                  <TableCell className="tabular-nums">{hhmm(o.created_at)}</TableCell>
                  <TableCell>{ORDER_TYPES[o.order_type].label}</TableCell>
                  <TableCell>{o.table_id ? `Table ${o.table_id}` : o.customer_name || '—'}</TableCell>
                  <TableCell>{o.waiter_name || '—'}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{money(o.total)}</TableCell>
                  <TableCell>
                    {o.status === 'paid'
                      ? <Badge variant="outline" className="border-status-good text-status-good">Paid</Badge>
                      : <Badge variant="destructive">Cancelled</Badge>}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="outline" size="sm"><Link to={`/bill/order/${o.id}`}><PrinterIcon />Bill</Link></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </>
  );
}
