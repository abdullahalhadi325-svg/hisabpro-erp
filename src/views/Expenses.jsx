import React, { useState } from 'react';
import { taka, int, reportSummary } from '../lib/calc.js';
import { Icon, Modal, Field, Empty, fmtDate, Stat } from '../components/ui.jsx';

const CATEGORIES = ['Transport', 'Electricity', 'Rent', 'Staff food', 'Packaging', 'Mobile recharge', 'Maintenance', 'Other'];

export default function Expenses({ state, t, perm, act, toast }) {
  const [form, setForm] = useState(null);
  const [cat, setCat] = useState('All');
  const month = reportSummary(state.sales, state.expenses, 'month');
  const week = reportSummary(state.sales, state.expenses, '7d');
  const visible = [...state.expenses]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .filter((e) => cat === 'All' || e.category === cat);

  const save = () => {
    if (int(form.amount) < 1) { toast('Enter a valid amount.', true); return; }
    act.addExpense({ category: form.category, amount: int(form.amount), note: form.note.trim() });
    toast(`Expense added: ${form.category} ${taka(int(form.amount))}`);
    setForm(null);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Expenses (7 days)" value={taka(week.expenses)} icon="wallet" />
        <Stat label="Expenses (this month)" value={taka(month.expenses)} sub="Feeds net profit in Reports" icon="calendar" />
      </div>
      <div className="flex flex-wrap gap-2 items-center">
        <div className="flex gap-2 overflow-x-auto pb-1 flex-1">
          {['All', ...CATEGORIES].map((c) => (
            <button key={c} className={`chip ${cat === c ? 'chip-on' : ''}`} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => setForm({ category: 'Transport', amount: '', note: '' })}>
          <Icon name="plus" size={17} /> Add expense
        </button>
      </div>

      <section className="card overflow-hidden">
        {visible.length === 0 ? <Empty text="No expenses in this category yet." icon="wallet" /> : (
          <>
          <ul className="md:hidden">
            {visible.map((e) => (
              <li key={e.id} className="list-row">
                <span className="avatar"><Icon name="wallet" size={20} /></span>
                <div className="flex-1 min-w-0">
                  <p className="font-extrabold text-[14.5px] truncate">{e.category}</p>
                  <p className="text-[12.5px] text-muted truncate">{e.note || fmtDate(e.date)}</p>
                </div>
                <span className="money font-extrabold text-[15px]">{taka(e.amount)}</span>
                {perm.canDelete && (
                  <button className="icon-btn !w-11 !h-11 !text-danger shrink-0" aria-label="Delete expense"
                    onClick={() => { act.deleteExpense(e.id); toast('Expense deleted.'); }}>
                    <Icon name="trash" size={16} />
                  </button>
                )}
              </li>
            ))}
          </ul>
          <div className="tbl-wrap hidden md:block">
            <table className="tbl">
              <thead><tr><th>Date</th><th>Category</th><th>Note</th><th className="text-right">Amount</th><th></th></tr></thead>
              <tbody>
                {visible.map((e) => (
                  <tr key={e.id}>
                    <td className="whitespace-nowrap">{fmtDate(e.date)}</td>
                    <td><span className="badge badge-grey">{e.category}</span></td>
                    <td>{e.note || '—'}</td>
                    <td className="num text-right font-semibold">{taka(e.amount)}</td>
                    <td className="text-right">
                      {perm.canDelete && (
                        <button className="icon-btn !w-10 !h-10 !text-danger" aria-label="Delete expense"
                          onClick={() => { act.deleteExpense(e.id); toast('Expense deleted.'); }}>
                          <Icon name="trash" size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>

      {form && (
        <Modal title="Add expense" onClose={() => setForm(null)}>
          <div className="space-y-3">
            <Field label="Category">
              <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Amount (৳)"><input className="input num" type="number" min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Field>
            <Field label="Note"><input className="input" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="e.g. Sylhet theke mal ana" /></Field>
            <div className="flex gap-2"><button className="btn btn-primary flex-1" onClick={save}><Icon name="check" size={17} /> {t.save}</button><button className="btn btn-ghost" onClick={() => setForm(null)}>{t.cancel}</button></div>
          </div>
        </Modal>
      )}
    </div>
  );
}
