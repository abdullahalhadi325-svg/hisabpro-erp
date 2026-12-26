import React, { useEffect, useState } from 'react';
import { taka, isLowStock, int } from '../lib/calc.js';
import { Icon, Modal, Field, Empty } from '../components/ui.jsx';

const blank = { name: '', bn: '', sku: '', category: 'Grocery', unit: 'pcs', cost: '', price: '', stock: '', reorder: '10' };

export default function Products({ state, t, role, perm, act, toast }) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [onlyLow, setOnlyLow] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [editing, setEditing] = useState(null); // product or 'new'
  const [form, setForm] = useState(blank);
  const [adjusting, setAdjusting] = useState(null);
  const [adjQty, setAdjQty] = useState('10');
  const [confirm, setConfirm] = useState(null); // {type, product}
  const canEdit = role !== 'cashier';

  useEffect(() => { act.markTour('stock'); }, []); // visiting Products ticks tour step 2

  const categories = ['All', ...new Set(state.products.map((p) => p.category))];
  const visible = state.products.filter((p) =>
    (showArchived ? p.archived : !p.archived) &&
    (cat === 'All' || p.category === cat) &&
    (!onlyLow || isLowStock(p)) &&
    (p.name + p.bn + p.sku).toLowerCase().includes(query.toLowerCase()));

  const openForm = (p) => {
    setForm(p === 'new' ? blank : { ...p, cost: String(p.cost), price: String(p.price), stock: String(p.stock), reorder: String(p.reorder) });
    setEditing(p);
  };
  const save = () => {
    if (!form.name.trim()) { toast('Product name is required.', true); return; }
    const product = {
      id: editing === 'new' ? 'p' + Date.now() : editing.id,
      name: form.name.trim(), bn: form.bn.trim(), sku: form.sku.trim() || 'SKU-' + Date.now().toString().slice(-5),
      category: form.category, unit: form.unit.trim() || 'pcs',
      cost: int(form.cost), price: int(form.price), stock: int(form.stock), reorder: int(form.reorder),
      archived: editing === 'new' ? false : editing.archived,
    };
    act.saveProduct(product, editing === 'new');
    toast(editing === 'new' ? `Product added: ${product.name}` : `Product updated: ${product.name}`);
    setEditing(null);
  };

  const stockBadge = (p) => p.archived
    ? <span className="badge badge-grey">Archived</span>
    : p.stock === 0 ? <span className="badge badge-danger">Out of stock</span>
    : isLowStock(p) ? <span className="badge badge-warn">Low · {p.stock} {p.unit}</span>
    : <span className="badge badge-ok">{p.stock} {p.unit}</span>;

  const actions = (p) => canEdit && (
    <div className="flex gap-1.5 justify-end">
      <button className="icon-btn !w-11 !h-11" aria-label={`Adjust stock ${p.name}`} onClick={() => { setAdjusting(p); setAdjQty('10'); }}><Icon name="box" size={17} /></button>
      <button className="icon-btn !w-11 !h-11" aria-label={`Edit ${p.name}`} onClick={() => openForm(p)}><Icon name="edit" size={17} /></button>
      {perm.canDelete && !p.archived && (
        <button className="icon-btn !w-11 !h-11" aria-label={`Archive ${p.name}`} onClick={() => setConfirm({ type: 'archive', product: p })}><Icon name="trash" size={17} /></button>
      )}
      {perm.canDelete && p.archived && (
        <>
          <button className="btn btn-ghost btn-sm" onClick={() => { act.archiveProduct(p.id, false); toast(`Restored: ${p.name}`); }}>Restore</button>
          <button className="icon-btn !w-11 !h-11 !text-danger" aria-label={`Delete ${p.name}`} onClick={() => setConfirm({ type: 'delete', product: p })}><Icon name="trash" size={17} /></button>
        </>
      )}
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="toolbar-sticky flex flex-wrap gap-2 items-center">
        <div className="relative w-full sm:w-auto sm:flex-1 sm:min-w-[220px]">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"><Icon name="search" size={18} /></span>
          <input className="input !pl-11 !rounded-full shadow-sm" placeholder={`${t.search} name, SKU, বাংলা…`} value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search products" />
        </div>
        <select className="input !w-auto" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category filter">
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button className={`chip !min-h-[44px] ${onlyLow ? 'chip-on' : ''}`} onClick={() => setOnlyLow(!onlyLow)}>Low stock only</button>
        <button className={`chip !min-h-[44px] ${showArchived ? 'chip-on' : ''}`} onClick={() => setShowArchived(!showArchived)}>Archived</button>
        {canEdit && <button className="btn btn-primary" onClick={() => openForm('new')}><Icon name="plus" size={18} /> Add product</button>}
      </div>
      {!canEdit && <p className="text-[13px] text-muted bg-tint rounded-lg px-3 py-2.5">Cashier role: stock view only. Adding, editing and adjusting products needs Manager or Owner.</p>}

      <section className="card overflow-hidden">
        {visible.length === 0 ? <Empty text="No products found for this filter." /> : (
          <>
            <div className="tbl-wrap hidden md:block">
              <table className="tbl">
                <thead><tr><th>Product</th><th>Category</th><th className="text-right">Cost</th><th className="text-right">Sale price</th><th className="text-right">Margin</th><th>Stock</th><th></th></tr></thead>
                <tbody>
                  {visible.map((p) => (
                    <tr key={p.id} className={isLowStock(p) ? 'bg-[#FFF9EC]' : ''}>
                      <td><span className="font-semibold">{p.name}</span><br /><span className="text-[12px] text-muted">{p.bn} · {p.sku}</span></td>
                      <td>{p.category}</td>
                      <td className="num text-right">{taka(p.cost)}</td>
                      <td className="num text-right font-semibold">{taka(p.price)}</td>
                      <td className="num text-right text-accent-dark font-semibold">{taka(p.price - p.cost)}</td>
                      <td>{stockBadge(p)}</td>
                      <td>{actions(p)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="md:hidden divide-y divide-[#EFEDE4]">
              {visible.map((p) => (
                <li key={p.id} className={`p-4 ${isLowStock(p) ? 'bg-[#FFF9EC]' : ''}`}>
                  <div className="flex justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-extrabold text-[15px]">{p.name}</p>
                      <p className="text-[12px] text-muted">{p.bn} · {p.sku} · {p.category}</p>
                      <p className="text-[12.5px] mt-1">Cost <span className="money font-semibold">{taka(p.cost)}</span> · Sale <span className="money font-semibold">{taka(p.price)}</span></p>
                    </div>
                    <div className="shrink-0">{stockBadge(p)}</div>
                  </div>
                  {canEdit && <div className="mt-2.5">{actions(p)}</div>}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {editing && (
        <Modal title={editing === 'new' ? 'Add product' : 'Edit product'} onClose={() => setEditing(null)}>
          <div className="space-y-3">
            <Field label="Product name (English)"><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Miniket Rice 25kg" /></Field>
            <Field label="বাংলা নাম"><input className="input" value={form.bn} onChange={(e) => setForm({ ...form, bn: e.target.value })} placeholder="যেমন: মিনিকেট চাল ২৫ কেজি" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="SKU"><input className="input" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="RICE-25" /></Field>
              <Field label="Category">
                <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {[...new Set(state.products.map((p) => p.category))].map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Unit"><input className="input" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="pcs / kg / bag" /></Field>
              <Field label="Reorder level"><input className="input num" type="number" min="0" value={form.reorder} onChange={(e) => setForm({ ...form, reorder: e.target.value })} /></Field>
              <Field label="Cost price (৳)"><input className="input num" type="number" min="0" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} /></Field>
              <Field label="Sale price (৳)"><input className="input num" type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></Field>
              <Field label="Opening stock"><input className="input num" type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></Field>
            </div>
            <div className="flex gap-2 pt-1">
              <button className="btn btn-primary flex-1" onClick={save}><Icon name="check" size={18} /> {t.save}</button>
              <button className="btn btn-ghost" onClick={() => setEditing(null)}>{t.cancel}</button>
            </div>
          </div>
        </Modal>
      )}

      {adjusting && (
        <Modal title={`Stock adjust — ${adjusting.name}`} onClose={() => setAdjusting(null)}>
          <p className="text-[14px] mb-3">Current stock: <b className="num">{adjusting.stock} {adjusting.unit}</b></p>
          <Field label="Quantity">
            <input className="input num" type="number" min="1" value={adjQty} onChange={(e) => setAdjQty(e.target.value)} />
          </Field>
          <div className="flex gap-2 mt-4">
            <button className="btn btn-primary flex-1" onClick={() => { act.adjustStock(adjusting.id, int(adjQty)); toast(`Stock increased: ${adjusting.name} +${int(adjQty)}`); setAdjusting(null); }}>
              <Icon name="plus" size={17} /> Add stock
            </button>
            <button className="btn btn-danger flex-1" onClick={() => { act.adjustStock(adjusting.id, -int(adjQty)); toast(`Stock reduced: ${adjusting.name} −${int(adjQty)}`); setAdjusting(null); }}>
              <Icon name="minus" size={17} /> Reduce (damage/loss)
            </button>
          </div>
        </Modal>
      )}

      {confirm && (
        <Modal title={confirm.type === 'archive' ? 'Archive product?' : 'Delete permanently?'} onClose={() => setConfirm(null)}>
          <p className="text-[14px]">{confirm.type === 'archive'
            ? `${confirm.product.name} will disappear from POS and product lists. Past invoices stay unchanged. You can restore it from Archived.`
            : `${confirm.product.name} will be deleted from the demo data. Past invoices keep their item snapshot.`}</p>
          <div className="flex gap-2 mt-4">
            <button className="btn btn-danger flex-1" onClick={() => {
              if (confirm.type === 'archive') { act.archiveProduct(confirm.product.id, true); toast(`Archived: ${confirm.product.name}`); }
              else { act.deleteProduct(confirm.product.id); toast(`Deleted: ${confirm.product.name}`); }
              setConfirm(null);
            }}>{confirm.type === 'archive' ? 'Archive' : 'Delete'}</button>
            <button className="btn btn-ghost" onClick={() => setConfirm(null)}>{t.cancel}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
