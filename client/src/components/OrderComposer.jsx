import MenuPicker, { CartSummary } from './MenuPicker';
import { orderCode, money } from '../orderTypes';
import NotifyStatus from './NotifyStatus';
import useOrderComposer, { CASH_CUSTOMER, NEW_WAITER } from './useOrderComposer';

// Admin-side new order: picture menu + cart + print options (old design; the logic is in useOrderComposer).
// type = dine_in (needs tableId, waiter) | takeaway | phone
export default function OrderComposer({ type, tableId, defaultWaiterId, reorderFrom, onSaved }) {
  const {
    menu, waiters, waiterId, setWaiterId, addingWaiter, setAddingWaiter, newWaiter, setNewWaiter, addWaiter,
    cart, setCart, form, set, msg, setMsg, reference, setReference, saved, setSaved, savedId,
    sheetOpen, setSheetOpen, saving, payOpen, setPayOpen, received, setReceived, paidOrder,
    isDineIn, isCounter, printOrder, print, save, itemCount, cartTotal, receivedNum, changeDue, quickCash,
    openPay, closePay, detailsLabel,
  } = useOrderComposer({ type, tableId, defaultWaiterId, reorderFrom, onSaved });

  const details = (
    <>
      {isDineIn && (
        <div className="field">
          <span>🧑‍🍳 Waiter *</span>
          <div className="waiter-row">
            <select
              className={!waiterId && msg ? 'invalid' : ''}
              value={waiterId}
              onChange={e => {
                if (e.target.value === NEW_WAITER) { setAddingWaiter(true); return; }
                setWaiterId(e.target.value);
                setMsg('');
              }}
            >
              <option value="">-- Waiter select karein --</option>
              {waiters.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
              <option value={NEW_WAITER}>➕ Naya waiter add karein…</option>
            </select>
            <button type="button" className="add-waiter-btn" title="Naya waiter" onClick={() => setAddingWaiter(a => !a)}>➕</button>
          </div>
          {addingWaiter && (
            <div className="new-waiter">
              <input
                autoFocus
                placeholder="Naye waiter ka naam"
                value={newWaiter}
                onChange={e => setNewWaiter(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addWaiter()}
              />
              <button type="button" className="primary" onClick={addWaiter} disabled={!newWaiter.trim()}>Add</button>
              <button type="button" className="link" onClick={() => { setAddingWaiter(false); setNewWaiter(''); }}>✕</button>
            </div>
          )}
        </div>
      )}
      {/* Customer details: phone / WhatsApp and email get the order confirmation */}
      <div className="cust-fields">
        <input
          placeholder={type === 'phone' ? 'Customer name *' : isDineIn ? 'Customer name (optional)' : `Customer name (khaali = ${CASH_CUSTOMER})`}
          value={form.customer_name} onChange={set('customer_name')}
        />
        <input type="tel" inputMode="tel" placeholder={type === 'phone' ? '📱 Phone / WhatsApp *' : '📱 Phone / WhatsApp (optional)'}
          value={form.customer_phone} onChange={set('customer_phone')} />
        <input type="email" inputMode="email" placeholder="✉️ Email (optional)" value={form.customer_email} onChange={set('customer_email')} />
      </div>
      {type === 'phone' && (
        <textarea placeholder="Delivery address (khaali = customer khud lene aayega)" value={form.address} onChange={set('address')} />
      )}
      <textarea placeholder={type === 'dine_in' ? 'Note (e.g. kam mirch)' : 'Note'} value={form.note} onChange={set('note')} />
    </>
  );

  return (
    <>
      <div className="two-col" id="composer">
        <MenuPicker menu={menu} cart={cart} setCart={setCart} />
        <aside className="panel" id="cart">
          {tableId && <h3>🍽️ Table {tableId}</h3>}
          {reference && (
            <div className="reorder-ref">
              <div className="line">
                <b>🔁 {orderCode(reference)} mein pehle se</b>
                <button className="link" onClick={() => setReference(null)} title="Hatayein">✕</button>
              </div>
              <ul>
                {reference.items.map(i => <li key={i.menu_item_id}>{i.name} × {i.qty}</li>)}
              </ul>
              <small>Sirf naye items add karein. Naye order aur print mein sirf naye items honge.</small>
              <button
                className="btn-outline"
                onClick={() => setCart(Object.fromEntries(reference.items.map(i => [i.menu_item_id, i.qty])))}
              >
                ↺ Yahi sab dobara add karein
              </button>
            </div>
          )}
          {details}
          <CartSummary menu={menu} cart={cart} />
          {isCounter ? (
            <button className="primary pay-btn" disabled={!itemCount} onClick={openPay}>💰 Receive Payment</button>
          ) : (
            <div className="add-row">
              <button className="primary" disabled={!itemCount || saving} onClick={() => save()}>{saving ? '⏳ Order add ho raha hai…' : 'Add Order'}</button>
              <button className="btn-outline" disabled={!itemCount || saving} onClick={() => save(true)}>🖨️ Add Order &amp; Print</button>
            </div>
          )}
          {msg && <p className="msg warn">{msg}</p>}
          {savedId && (
            <div className="print-box">
              <div className="print-box-head">
                <b>✅ Order {orderCode(saved)} add ho gaya</b>
                <button className="link" onClick={() => setSaved(null)}>✕</button>
              </div>
              <div className="print-box-items">
                <small>Print mein sirf is order ke items:</small>
                <div>{saved.lines.join(', ')}</div>
              </div>
              <NotifyStatus notify={saved.notify} />
              <button className="primary print-both-btn" onClick={() => print('both')}><b>🖨️ Print Both</b><small>Kitchen + Customer</small></button>
              <div className="print-box-row">
                <button className="btn-outline" onClick={() => print('kot')}>🍳 Kitchen</button>
                <button className="btn-outline" onClick={() => print('bill')}>🧾 Customer</button>
              </div>
            </div>
          )}
        </aside>
      </div>
      {/* Phone-only POS bar: details sheet, cart, save + print */}
      <div className="pos-bar">
        <button className={`pos-btn ${msg && !sheetOpen ? 'attention' : ''}`} onClick={() => setSheetOpen(true)}>
          <span>{isDineIn ? '🧑‍🍳' : '👤'}</span>
          <small>{detailsLabel}</small>
        </button>
        <button className="pos-cart" onClick={() => document.getElementById('cart')?.scrollIntoView({ behavior: 'smooth' })}>
          <small>🛒 {itemCount} item{itemCount === 1 ? '' : 's'}</small>
          <b>{money(cartTotal)}</b>
        </button>
        {isCounter ? (
          <button className="pos-print" disabled={!itemCount} onClick={openPay}>
            <span>💰</span>
            <small>Pay</small>
          </button>
        ) : (
          <button className="pos-print" disabled={!itemCount || saving} onClick={() => save(true)}>
            <span>🖨️</span>
            <small>Print</small>
          </button>
        )}
      </div>

      {sheetOpen && (
        <div className="sheet-backdrop" onClick={() => setSheetOpen(false)}>
          <div className="sheet" onClick={e => e.stopPropagation()}>
            <div className="sheet-head">
              <b>{isDineIn ? `🧑‍🍳 Table ${tableId} · Waiter & Note` : '👤 Customer Details'}</b>
              <button className="link" onClick={() => setSheetOpen(false)}>✕</button>
            </div>
            {details}
            {msg && <p className="msg warn">{msg}</p>}
            <div className="add-row">
              <button className="btn-outline" onClick={() => { setSheetOpen(false); setMsg(''); }}>✓ Done</button>
              {isCounter
                ? <button className="primary" disabled={!itemCount} onClick={openPay}>💰 Receive Payment</button>
                : <button className="primary" disabled={!itemCount || saving} onClick={() => save(true)}>{saving ? '⏳ …' : <>🖨️ Order &amp; Print</>}</button>}
            </div>
          </div>
        </div>
      )}

      {payOpen && (
        <div className="modal-backdrop" onClick={paidOrder ? closePay : () => setPayOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            {!paidOrder ? (
              <>
                <div className="sheet-head">
                  <b>💰 Receive Payment</b>
                  <button className="link" onClick={() => setPayOpen(false)}>✕</button>
                </div>
                <div className="pay-total"><small>Total</small><b>{money(cartTotal)}</b></div>
                <label className="field">
                  <span>Customer ne diye (Rs)</span>
                  <input
                    autoFocus
                    type="number"
                    inputMode="numeric"
                    placeholder={String(cartTotal)}
                    value={received}
                    onChange={e => setReceived(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && changeDue >= 0 && !saving && save(false, true)}
                  />
                </label>
                <div className="quick-cash">
                  {quickCash.map(v => (
                    <button key={v} className={receivedNum === v ? 'active' : ''} onClick={() => setReceived(String(v))}>
                      {v === cartTotal ? 'Exact' : money(v)}
                    </button>
                  ))}
                </div>
                <div className={`change-due ${changeDue < 0 ? 'short' : ''}`}>
                  {changeDue < 0 ? <>⚠️ {money(-changeDue)} kam hain</> : <>Wapas dein: <b>{money(changeDue)}</b></>}
                </div>
                {msg && <p className="msg warn">{msg}</p>}
                <button className="primary pay-btn" disabled={changeDue < 0 || saving} onClick={() => save(false, true)}>{saving ? '⏳ Payment save ho rahi hai…' : '✅ Payment Receive'}</button>
              </>
            ) : (
              <>
                <div className="paid-head">✅ {orderCode(paidOrder)} · Paid</div>
                <div className="paid-lines">{paidOrder.lines.join(', ')}</div>
                <div className="line"><span>Total</span><b>{money(paidOrder.total)}</b></div>
                <div className="line"><span>Received</span><span>{money(paidOrder.paid_amount ?? paidOrder.total)}</span></div>
                <div className="line change-line"><span>Wapas dein</span><b>{money(paidOrder.change)}</b></div>
                <NotifyStatus notify={paidOrder.notify} />
                {/* One button: kitchen slip + customer bill come out together */}
                <button className="primary pay-btn" onClick={() => printOrder(paidOrder.id, 'both')}>🖨️ Print</button>
                <button className="link new-order-link" onClick={closePay}>➕ Naya Order</button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
