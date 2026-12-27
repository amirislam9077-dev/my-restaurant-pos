import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';

// How much work each waiter did (dine-in orders they took that got paid)
// Shared with the new design (next/reports/WaiterReport.jsx)
export function useWaiterReport() {
  const { report } = useOutletContext();
  const { waiters, daily } = report;
  const [selectedId, setSelectedId] = useState(null);
  const working = waiters.filter(w => w.orders);
  const totalSales = waiters.reduce((t, w) => t + w.sales, 0);
  const maxSales = Math.max(0, ...waiters.map(w => w.sales));
  const selected = waiters.find(w => w.id === selectedId) || working[0];
  const selDaily = selected ? daily.map(d => selected.daily.find(x => x.day === d.day) || { day: d.day, orders: 0, sales: 0 }) : [];
  return { waiters, working, totalSales, maxSales, selected, setSelectedId, selDaily };
}
