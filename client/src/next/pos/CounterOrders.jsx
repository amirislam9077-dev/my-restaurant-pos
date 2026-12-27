import { useEffect, useState } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { HandPlatterIcon, HourglassIcon } from 'lucide-react';

import { ORDER_TYPES, newestOrderId, paidNotServed } from '../../orderTypes';
import OrderCard from './OrderCard.jsx';
import OrderComposer from './OrderComposer.jsx';
import { PageHeading, SectionTitle } from './parts.jsx';

// Takeaway (counter) and Phone orders in the new design; same lists and rules as pages/admin/CounterOrders.jsx
export default function CounterOrders({ type }) {
  const { orders, reload, setStatus } = useOutletContext();
  const [reorderFrom, setReorderFrom] = useState(null);
  const list = orders.filter((o) => o.order_type === type);
  const newestId = newestOrderId(list);
  const info = ORDER_TYPES[type];
  // Takeaway: paid at the counter but food not handed over yet, and leftovers that still need payment
  const toServe = list.filter(paidNotServed);
  const unpaid = list.filter((o) => !paidNotServed(o));
  // sidebar 'Serve baaki' link: /takeaway#serve jumps to that list
  const { hash, key } = useLocation();
  useEffect(() => {
    if (hash === '#serve') document.getElementById('serve')?.scrollIntoView({ behavior: 'smooth' });
  }, [hash, key, toServe.length > 0]);
  const cards = (l) => (
    <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
      {l.map((o) => (
        <OrderCard key={o.id} order={o} onStatus={setStatus} onReorder={(o2) => setReorderFrom({ ...o2 })} isNew={o.id === newestId} />
      ))}
    </div>
  );

  return (
    <>
      {/* Current orders first (owner: they should be at the top, not under the menu), then the new order form */}

      {type === 'takeaway' ? (
        <>
          {toServe.length > 0 && (
            <section id="serve" className="flex scroll-mt-4 flex-col gap-4">
              <SectionTitle count={toServe.length}><HandPlatterIcon className="size-5" />Paid · serve baaki</SectionTitle>
              {cards(toServe)}
            </section>
          )}
          {/* Takeaway is paid at the counter, so this only lists leftovers that still need payment */}
          {unpaid.length > 0 && (
            <section className="flex flex-col gap-4">
              <SectionTitle count={unpaid.length}><HourglassIcon className="size-5" />Payment baaki</SectionTitle>
              {cards(unpaid)}
            </section>
          )}
        </>
      ) : list.length > 0 && (
        <section className="flex flex-col gap-4">
          <SectionTitle count={list.length}>Active {info.label} orders</SectionTitle>
          {cards(list)}
        </section>
      )}
      <OrderComposer type={type} reorderFrom={reorderFrom} onSaved={reload} heading={(
        <PageHeading
          title={`New ${info.label} order`}
          sub={type === 'takeaway' ? 'Counter par order lein aur wahin payment receive karein' : 'Phone par order lein: customer ka naam aur phone zaroori hai'}
        />
      )} />
    </>
  );
}
