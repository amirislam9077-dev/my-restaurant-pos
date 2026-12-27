import { CheckCircle2Icon, CircleAlertIcon, PrinterIcon, UserIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

import { usePayment } from '../../components/PaymentModal';
import { money } from '../../orderTypes';
import { noEmoji } from './OrderCard.jsx';

// The payment box in the new design: Kasirku's Dialog + its checkout summary look.
// Same props and the same logic (usePayment) as the old components/PaymentModal.jsx:
// onConfirm(amount) saves the payment; done = { label, onClick } is the print button shown after;
// customer: the customer's name, shown on both screens (optional)
// breakdown: optional [[label, amount], ...] (first order + reorders); extra: shown after paying; doneText: the close button's words
export default function PaymentDialog({ title, subtitle, breakdown, total, onConfirm, onClose, done, extra, customer, doneText = 'Done' }) {
  const { received, setReceived, paid, error, busy, amount, change, quickCash, confirm } = usePayment(total, onConfirm);
  const many = breakdown?.length > 1;
  const who = customer && (
    <p className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
      <UserIcon className="size-4 text-muted-foreground" /><span className="text-muted-foreground">Customer</span>
      <span className="ml-auto font-medium">{customer}</span>
    </p>
  );

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        {paid === null ? (
          <>
            <DialogHeader>
              <DialogTitle>Receive payment · {title}</DialogTitle>
              {subtitle && <DialogDescription>{subtitle}</DialogDescription>}
            </DialogHeader>
            {who}

            {many && (
              <div className="space-y-1 rounded-lg border p-3 text-sm">
                {breakdown.map(([label, amt]) => (
                  <div key={label} className="flex justify-between gap-3">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="tabular-nums">{money(amt)}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex items-baseline justify-between rounded-lg bg-muted px-4 py-3">
              <span className="text-sm text-muted-foreground">{many ? 'Total (sab orders)' : 'Total'}</span>
              <span className="text-2xl font-bold tabular-nums">{money(total)}</span>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="pay-received">Customer ne diye (Rs)</Label>
              <Input
                id="pay-received"
                autoFocus
                type="number"
                inputMode="numeric"
                className="h-11 text-lg tabular-nums"
                placeholder={String(total)}
                value={received}
                onChange={(e) => setReceived(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && confirm()}
              />
              <div className="flex flex-wrap gap-2">
                {quickCash.map((v) => (
                  <Button key={v} size="sm" variant={amount === v ? 'default' : 'outline'} onClick={() => setReceived(String(v))}>
                    {v === total ? 'Exact' : money(v)}
                  </Button>
                ))}
              </div>
            </div>

            <div
              className={cn(
                'flex items-center justify-between rounded-lg border px-4 py-3 font-medium',
                change < 0 ? 'border-destructive/40 text-destructive' : 'border-status-good/40 text-status-good',
              )}
            >
              {change < 0
                ? <span className="flex items-center gap-2"><CircleAlertIcon className="size-4" />{money(-change)} kam hain</span>
                : <><span>Wapas dein</span><span className="text-xl font-bold tabular-nums">{money(change)}</span></>}
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}

            <DialogFooter>
              <Button size="lg" className="w-full" disabled={change < 0 || busy} onClick={confirm}>
                <CheckCircle2Icon />{busy ? 'Payment save ho rahi hai…' : 'Payment Receive'}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-status-good">
                <CheckCircle2Icon className="size-5" />{title} · Paid
              </DialogTitle>
              {subtitle && <DialogDescription>{subtitle}</DialogDescription>}
            </DialogHeader>
            {who}
            <div className="space-y-2 rounded-lg border p-4 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Total</span><b className="tabular-nums">{money(total)}</b></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Received</span><span className="tabular-nums">{money(paid)}</span></div>
              <div className="flex items-baseline justify-between border-t pt-2">
                <span className="font-medium">Wapas dein</span>
                <span className="text-2xl font-bold tabular-nums text-status-good">{money(paid - total)}</span>
              </div>
            </div>
            {extra}
            <DialogFooter className="gap-2 sm:flex-col sm:space-x-0">
              {done && (
                <Button size="lg" className="w-full" onClick={done.onClick}>
                  <PrinterIcon />{noEmoji(done.label)}
                </Button>
              )}
              <Button variant="outline" className="w-full" onClick={onClose}>{doneText}</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
