import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { newestOrderId } from '../orderTypes';

// State and actions of the Dine-In page (next/pos/DineIn.jsx)
export function useDineIn() {
  const { tables, orders, reload, setStatus, payTable } = useOutletContext();
  const [selected, setSelected] = useState(null);
  const [reorderFrom, setReorderFrom] = useState(null);

  // Manual table pick: fresh cart, forget any pending reorder
  const pickTable = (id) => {
    setReorderFrom(null);
    setSelected(id);
  };

  const reorder = (order) => {
    setSelected(order.table_id);
    setReorderFrom({ ...order }); // new object so the composer refills even for the same order
  };

  const dineIn = orders.filter(o => o.order_type === 'dine_in');
  const newestId = newestOrderId(dineIn);
  const shown = selected ? dineIn.filter(o => o.table_id === selected) : dineIn;

  // Group by table number (1, 2, 3...), oldest order first inside each table
  const groups = [...new Set(shown.map(o => o.table_id))]
    .sort((a, b) => a - b)
    .map(id => {
      const list = shown.filter(o => o.table_id === id).sort((a, b) => a.id - b.id);
      const active = list.filter(o => o.status !== 'cancelled');
      return {
        id,
        list,
        total: active.reduce((s, o) => s + o.total, 0),
        waiters: [...new Set(list.map(o => o.waiter_name).filter(Boolean))],
        canClose: list.some(o => o.status === 'accepted' || o.status === 'served'),
      };
    });
  return { tables, reload, setStatus, payTable, selected, reorderFrom, pickTable, reorder, newestId, shown, groups };
}
