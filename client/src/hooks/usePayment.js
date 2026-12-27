import { useState } from 'react';

// Ask how much cash the customer handed over, show the change, then offer print buttons.
// onConfirm(amount) must save the payment; done = { label, onClick } is the print button shown after.
// breakdown: optional [[label, amount], ...] shown above the total (e.g. first order + reorders)
// The logic of the payment dialog (next/pos/PaymentDialog.jsx).
export function usePayment(total, onConfirm) {
  const [received, setReceived] = useState('');
  const [paid, setPaid] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const amount = received === '' ? total : Number(received);
  const change = amount - total;
  const quickCash = [...new Set([total, Math.ceil(total / 100) * 100, 500, 1000, 2000, 5000])]
    .filter(v => v >= total).sort((a, b) => a - b).slice(0, 5);

  const confirm = async () => {
    if (change < 0 || busy) return;
    setBusy(true);
    try {
      await onConfirm(amount);
      setPaid(amount);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return { received, setReceived, paid, error, busy, amount, change, quickCash, confirm };
}
