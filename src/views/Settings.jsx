import React, { useState } from 'react';
import { Icon, Field, Modal } from '../components/ui.jsx';
import { PERMISSIONS } from '../lib/data.js';

const MODULE_LABELS = {
  dashboard: 'Dashboard', pos: 'POS', products: 'Products', purchases: 'Purchases',
  customers: 'Customers', sales: 'Sales', expenses: 'Expenses', reports: 'Reports', settings: 'Settings',
};

export default function Settings({ state, t, role, act, toast, setRole }) {
  const [shop, setShop] = useState(state.shop);
  const [staffForm, setStaffForm] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'hisabpro-demo-data.json';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Demo data JSON downloaded.');
  };

  return (
    <div className="space-y-4">
      <section className="card p-4 sm:p-5">
        <h2 className="font-extrabold text-[15.5px] mb-1">Shop information</h2>
        <p className="text-[13px] text-muted mb-3">This is the sample shop inside the demo. It appears on invoices. The software credit stays separate in the footer.</p>
        <div className="grid sm:grid-cols-3 gap-3">
          <Field label="Shop name"><input className="input" value={shop.name} onChange={(e) => setShop({ ...shop, name: e.target.value })} /></Field>
          <Field label="Address"><input className="input" value={shop.address} onChange={(e) => setShop({ ...shop, address: e.target.value })} /></Field>
          <Field label="Phone"><input className="input" value={shop.phone} onChange={(e) => setShop({ ...shop, phone: e.target.value })} /></Field>
        </div>
        <button className="btn btn-primary mt-3" onClick={() => { act.saveShop(shop); toast('Shop information saved. New invoices will use it.'); }}>
          <Icon name="check" size={17} /> Save shop info
        </button>
      </section>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between px-4 sm:px-5 pt-4">
          <h2 className="font-extrabold text-[15.5px]">Staff & roles</h2>
          <button className="btn btn-ghost btn-sm" onClick={() => setStaffForm({ name: '', role: 'cashier', phone: '' })}>
            <Icon name="plus" size={15} /> Add staff
          </button>
        </div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Name</th><th>Role</th><th>Phone</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {state.staff.map((s) => (
                <tr key={s.id} className={s.active ? '' : 'opacity-55'}>
                  <td className="font-semibold">{s.name}</td>
                  <td><span className="badge badge-ok capitalize">{s.role}</span></td>
                  <td className="num">{s.phone}</td>
                  <td>{s.active ? <span className="badge badge-ok">Active</span> : <span className="badge badge-grey">Inactive</span>}</td>
                  <td className="text-right">
                    <div className="flex gap-1.5 justify-end">
                      <button className="btn btn-ghost btn-sm" onClick={() => setRole(s.role)}>View as {s.role}</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => { act.toggleStaff(s.id); toast(`${s.name} is now ${s.active ? 'inactive' : 'active'}.`); }}>
                        {s.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 pb-4">
          <h3 className="font-bold text-[13.5px] mt-2 mb-2">Permission matrix</h3>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Module</th><th>Owner</th><th>Manager</th><th>Cashier</th></tr></thead>
              <tbody>
                {Object.entries(MODULE_LABELS).map(([key, label]) => (
                  <tr key={key}>
                    <td className="font-medium">{label}</td>
                    {['owner', 'manager', 'cashier'].map((r) => (
                      <td key={r}>{PERMISSIONS[r].modules.includes(key)
                        ? <span className="text-accent-dark font-bold">Yes</span>
                        : <span className="text-muted">—</span>}</td>
                    ))}
                  </tr>
                ))}
                <tr><td className="font-medium">See profit</td><td className="text-accent-dark font-bold">Yes</td><td className="text-accent-dark font-bold">Yes</td><td className="text-muted">—</td></tr>
                <tr><td className="font-medium">Returns</td><td className="text-accent-dark font-bold">Yes</td><td className="text-accent-dark font-bold">Yes</td><td className="text-muted">—</td></tr>
                <tr><td className="font-medium">Deletes</td><td className="text-accent-dark font-bold">Yes</td><td className="text-muted">—</td><td className="text-muted">—</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-[12.5px] text-muted mt-2">You are viewing as <b className="capitalize">{role}</b>. Permissions are enforced in navigation and actions, not just hidden buttons.</p>
        </div>
      </section>

      <section className="card p-4 sm:p-5">
        <h2 className="font-extrabold text-[15.5px] mb-1">Demo data</h2>
        <p className="text-[13px] text-muted mb-3">Everything you change is saved in this browser (localStorage). Export a copy, or reset back to the original sample data.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-ghost" onClick={exportJSON}><Icon name="download" size={17} /> Export JSON</button>
          <button className="btn btn-danger" onClick={() => setConfirmReset(true)}><Icon name="refresh" size={17} /> {t.resetDemo}</button>
        </div>
      </section>

      {staffForm && (
        <Modal title="Add staff member" onClose={() => setStaffForm(null)}>
          <div className="space-y-3">
            <Field label="Name"><input className="input" value={staffForm.name} onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Role">
                <select className="input" value={staffForm.role} onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}>
                  <option value="manager">Manager</option>
                  <option value="cashier">Cashier</option>
                  <option value="owner">Owner</option>
                </select>
              </Field>
              <Field label="Phone"><input className="input" value={staffForm.phone} onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })} placeholder="01XXX-XXXXXX" /></Field>
            </div>
            <div className="flex gap-2">
              <button className="btn btn-primary flex-1" onClick={() => {
                if (!staffForm.name.trim()) { toast('Staff name is required.', true); return; }
                act.addStaff({ name: staffForm.name.trim(), role: staffForm.role, phone: staffForm.phone.trim() });
                toast(`Staff added: ${staffForm.name.trim()} (${staffForm.role})`);
                setStaffForm(null);
              }}><Icon name="check" size={17} /> {t.save}</button>
              <button className="btn btn-ghost" onClick={() => setStaffForm(null)}>{t.cancel}</button>
            </div>
          </div>
        </Modal>
      )}

      {confirmReset && (
        <Modal title="Reset demo data?" onClose={() => setConfirmReset(false)}>
          <p className="text-[14px]">All your changes in this browser will be replaced with the original sample shop, products, sales and dues.</p>
          <div className="flex gap-2 mt-4">
            <button className="btn btn-danger flex-1" onClick={() => { act.resetDemo(); setShop(state.shop); setConfirmReset(false); toast('Demo reset to sample data.'); }}>
              <Icon name="refresh" size={16} /> Reset everything
            </button>
            <button className="btn btn-ghost" onClick={() => setConfirmReset(false)}>{t.cancel}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
