import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { ClipboardListIcon } from 'lucide-react';

import { ORDER_TYPES, newestOrderId } from '../../orderTypes';
import OrderCard from './OrderCard.jsx';
import OrderComposer from './OrderComposer.jsx';
import { Empty, PageHeading, SectionTitle } from './parts.jsx';

// Takeaway (counter) and Phone orders in the new design; same lists and rules as pages/admin/CounterOrders.jsx
export default function CounterOrders({ type }) {
  const { orders, reload, setStatus } = useOutletContext();
  const [reorderFrom, setReorderFrom] = useState(null);
  const list = orders.filter((o) => o.order_type === type);
  const newestId = newestOrderId(list);
  const info = ORDER_TYPES[type];

  return (
    <>
      <PageHeading
        title={`New ${info.label} order`}
        sub={type === 'takeaway' ? 'Counter par order lein aur wahin payment receive karein' : 'Phone par order lein: customer ka naam aur phone zaroori hai'}
      />
      <OrderComposer type={type} reorderFrom={reorderFrom} onSaved={reload} />

      {/* Takeaway is paid at the counter, so this only lists leftovers that still need payment */}
      {(type !== 'takeaway' || list.length > 0) && (
        <section className="flex flex-col gap-4">
          <SectionTitle count={list.length}>
            {type === 'takeaway' ? `Pending ${info.label} orders · payment baaki` : `Active ${info.label} orders`}
          </SectionTitle>
          {!list.length && <Empty icon={ClipboardListIcon} title="Koi active order nahi" />}
          <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
            {list.map((o) => (
              <OrderCard key={o.id} order={o} onStatus={setStatus} onReorder={(o2) => setReorderFrom({ ...o2 })} isNew={o.id === newestId} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
