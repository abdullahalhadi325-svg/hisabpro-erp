import React, { useState } from 'react';
import { taka } from '../lib/calc.js';
import { Icon, Modal, Empty, fmtDate } from '../components/ui.jsx';

export default function Sales({ state, t, perm, act, toast, openInvoice }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [returning, setReturning] = useState(null);

  const visible = [...state.sales]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .filter((s) => (filter === 'all' || s.status === filter) &&
      (s.invoiceNo + s.customerName).toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="space-y-3">
      <div className="toolbar-sticky flex flex-wrap gap-2 items-center">
        <div className="relative w-full sm:w-auto sm:flex-1 sm:min-w-[220px]">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"><Icon name="search" size={18} /></span>
          <input className="input !pl-11 !rounded-full shadow-sm" placeholder={`${t.search} invoice no, customer…`} value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search sales" />
        </div>
        {[['all', 'All'], ['completed', 'Completed'], ['returned', 'Returned']].map(([v, label]) => (
          <button key={v} className={`chip !min-h-[44px] ${filter === v ? 'chip-on' : ''}`} onClick={() => setFilter(v)}>{label}</button>
        ))}
      </div>

      <section className="card overflow-hidden">
        {visible.length === 0 ? <Empty text="No sales found for this filter." icon="receipt" /> : (
          <>
          <ul className="md:hidden">
            {visible.map((s) => (
              <li key={s.id} className={`list-row !items-start ${s.status === 'returned' ? 'opacity-60' : ''}`}>
                <span className="avatar"><Icon name="receipt" size={20} /></span>
                <div className="flex-1 min-w-0">
                  <p className="font-extrabold text-[15px] truncate">{s.customerName}</p>
                  <p className="text-[12.5px] text-muted">{s.invoiceNo} · {fmtDate(s.date)} · {s.items.reduce((a, l) => a + l.qty, 0)} items</p>
                  <p className="text-[13px] mt-1">
                    <span className="money font-extrabold">{taka(s.total)}</span>
                    {s.due > 0 && s.status === 'completed' && <span className="money font-bold text-warn"> · due {taka(s.due)}</span>}
                    {' '}{s.status === 'returned' ? <span className="badge badge-danger">Returned</span> : <span className="badge badge-ok">Completed</span>}
                  </p>
                  <div className="flex gap-2 mt-2.5">
                    <button className="btn btn-ghost btn-sm flex-1" onClick={() => openInvoice(s)}><Icon name="eye" size={15} /> Invoice</button>
                    {perm.canReturn && s.status === 'completed' && (
                      <button className="btn btn-danger btn-sm flex-1" onClick={() => setReturning(s)}><Icon name="undo" size={15} /> Return</button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="tbl-wrap hidden md:block">
            <table className="tbl">
              <thead><tr><th>Invoice</th><th>Customer</th><th>Items</th><th className="text-right">Total</th><th className="text-right">Paid</th><th className="text-right">Due</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {visible.map((s) => (
                  <tr key={s.id} className={s.status === 'returned' ? 'opacity-60' : ''}>
                    <td><span className="font-semibold">{s.invoiceNo}</span><br /><span className="text-[12px] text-muted">{fmtDate(s.date)} · {s.cashier}</span></td>
                    <td>{s.customerName}<br /><span className="text-[12px] text-muted">{s.paymentMethod}</span></td>
                    <td className="num">{s.items.reduce((a, l) => a + l.qty, 0)}</td>
                    <td className="num text-right font-semibold">{taka(s.total)}</td>
                    <td className="num text-right">{taka(s.paid)}</td>
                    <td className="num text-right">{s.due > 0 && s.status === 'completed' ? <span className="text-warn font-semibold">{taka(s.due)}</span> : '—'}</td>
                    <td>{s.status === 'returned' ? <span className="badge badge-danger">Returned</span> : <span className="badge badge-ok">Completed</span>}</td>
                    <td>
                      <div className="flex gap-1.5 justify-end">
                        <button className="btn btn-ghost btn-sm" onClick={() => openInvoice(s)}><Icon name="eye" size={15} /> Invoice</button>
                        {perm.canReturn && s.status === 'completed' && (
                          <button className="btn btn-danger btn-sm" onClick={() => setReturning(s)}><Icon name="undo" size={15} /> Return</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>
      {!perm.canReturn && <p className="text-[13px] text-muted bg-tint rounded-lg px-3 py-2.5">Cashier role can view invoices. Returns need Manager or Owner.</p>}

      {returning && (
        <Modal title={`Return ${returning.invoiceNo}?`} onClose={() => setReturning(null)}>
          <p className="text-[14px]">Full invoice return for <b>{returning.customerName}</b> ({taka(returning.total)}).</p>
          <ul className="text-[13.5px] text-muted list-disc pl-5 mt-2 space-y-1">
            <li>All items go back into stock.</li>
            <li>Due of {taka(returning.due)} is cancelled from the customer ledger.</li>
            <li>Paid amount {taka(returning.paid)} is treated as refunded; reports exclude this sale.</li>
          </ul>
          <div className="flex gap-2 mt-4">
            <button className="btn btn-danger flex-1" onClick={() => {
              act.returnSale(returning.id);
              toast(`${returning.invoiceNo} returned · stock restored, due reversed`);
              setReturning(null);
            }}><Icon name="undo" size={16} /> Confirm return</button>
            <button className="btn btn-ghost" onClick={() => setReturning(null)}>{t.cancel}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
