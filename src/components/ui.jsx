import React from 'react';
import { taka } from '../lib/calc.js';

const PATHS = {
  dashboard: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  pos: 'M4 7h16M4 7v11a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7M4 7l1.5-3h13L20 7M9 12h6M9 16h4',
  box: 'M12 3l9 4.5v9L12 21l-9-4.5v-9L12 3zM3 7.5l9 4.5 9-4.5M12 12v9',
  truck: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16.5 4.6a3.5 3.5 0 0 1 0 6.8M18 14.7c2 .7 3.5 2.5 3.5 5.3',
  receipt: 'M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21zM9 8h6M9 12h6M9 16h4',
  wallet: 'M3 7a2 2 0 0 1 2-2h13v3M3 7v11a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2zM16.5 15h.01',
  chart: 'M4 20V10M10 20V4M16 20v-8M21 20H3',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1',
  search: 'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM20 20l-3.8-3.8',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  x: 'M6 6l12 12M18 6L6 18',
  check: 'M4 12.5l5 5L20 6.5',
  alert: 'M12 3L2 20h20L12 3zM12 10v4M12 17.5h.01',
  print: 'M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z',
  download: 'M12 3v12M7 10l5 5 5-5M4 21h16',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
  edit: 'M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3zM13.5 6.5l3 3',
  menu: 'M4 7h16M4 12h16M4 17h16',
  refresh: 'M20 12a8 8 0 1 1-2.3-5.6M20 3v5h-5',
  shield: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3zM9 12l2 2 4-4',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  undo: 'M8 5L4 9l4 4M4 9h9a7 7 0 0 1 0 14h-3',
  cash: 'M3 7h18v10H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 10h.01M18 14h.01',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  tag: 'M3 12V4h8l9 9-8 8-9-9zM7.5 7.5h.01',
  home: 'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5',
  dots: 'M5 12h.01M12 12h.01M19 12h.01',
  arrow: 'M4 12h15M14 6l6 6-6 6',
  chevD: 'M6 9l6 6 6-6',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z',
};

export function Icon({ name, size = 20, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={PATHS[name] || PATHS.box} />
    </svg>
  );
}

export function Modal({ title, onClose, children, wide = false }) {
  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" className="absolute inset-0 bg-[#0B2E1F]/55 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`sheet ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}>
        <div className="sheet-handle" aria-hidden="true" />
        <div className="sheet-head">
          <h3 className="font-extrabold text-[17px]">{title}</h3>
          <button className="icon-btn !w-11 !h-11 !rounded-full" onClick={onClose} aria-label="Close"><Icon name="x" size={18} /></button>
        </div>
        <div className="px-5 py-4">{children}</div>
      </div>
    </div>
  );
}

export const Field = ({ label, children }) => (
  <div><label className="lbl">{label}</label>{children}</div>
);

export function Stat({ label, value, sub, tone = '', icon }) {
  return (
    <div className="card card-hover p-4 sm:p-5 rise">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12.5px] font-bold text-muted">{label}</p>
        {icon && <span className="icon-tile w-9 h-9 !rounded-xl"><Icon name={icon} size={17} /></span>}
      </div>
      <p className={`money text-[25px] sm:text-[27px] leading-tight font-extrabold mt-1.5 ${tone}`}>{value}</p>
      {sub && <p className="text-[12.5px] text-muted mt-1">{sub}</p>}
    </div>
  );
}

export const Empty = ({ text, icon = 'box' }) => (
  <div className="py-12 px-6 text-center">
    <span className="icon-tile w-14 h-14 !rounded-2xl mx-auto"><Icon name={icon} size={26} /></span>
    <p className="text-muted text-[14px] font-medium mt-3 max-w-[300px] mx-auto">{text}</p>
  </div>
);

export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) +
  ', ' + new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

// Custom SVG bar chart from real sales buckets.
export function BarChart({ days }) {
  const max = Math.max(...days.map((d) => d.revenue), 1);
  const W = 640, H = 200, base = 164, top = 24, bw = 54;
  const step = W / days.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Last 7 days sales chart">
      <defs>
        <linearGradient id="barToday" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2FBF71" /><stop offset="100%" stopColor="#0E6B3C" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line key={f} x1="0" x2={W} y1={base - (base - top) * f} y2={base - (base - top) * f} stroke="#EFE9DA" strokeWidth="1" />
      ))}
      {days.map((d, i) => {
        const h = Math.max(3, ((base - top) * d.revenue) / max);
        const x = i * step + (step - bw) / 2;
        const today = i === days.length - 1;
        return (
          <g key={i}>
            <rect className="chart-bar" style={{ animationDelay: `${i * 60}ms` }} x={x} y={base - h} width={bw} height={h} rx="9" fill={today ? 'url(#barToday)' : '#C4DCCB'} />
            <text x={x + bw / 2} y={base - h - 7} textAnchor="middle" fontSize="14" fontWeight="800" fill="#17231C">
              {d.revenue >= 1000 ? '৳' + Math.round(d.revenue / 100) / 10 + 'k' : '৳' + d.revenue}
            </text>
            <text x={x + bw / 2} y={base + 20} textAnchor="middle" fontSize="13" fontWeight="600" fill="#5E6E63">
              {d.date.toLocaleDateString('en-GB', { weekday: 'short' })}
            </text>
          </g>
        );
      })}
      <line x1="0" x2={W} y1={base} y2={base} stroke="#E7E0CF" strokeWidth="1.5" />
    </svg>
  );
}

export function InvoiceSheet({ sale, shop, t, onClose }) {
  if (!sale) return null;
  return (
    <Modal title={`${t.invoice} ${sale.invoiceNo}`} onClose={onClose} wide>
      <div id="invoice-sheet" className="border border-line rounded-[20px] p-5 sm:p-6 bg-[#FFFEF9] shadow-sm">
        <div className="flex flex-wrap justify-between gap-3 pb-4 border-b border-line">
          <div>
            <p className="text-[20px] font-extrabold text-pine">{shop.name}</p>
            <p className="text-[13px] text-muted">{shop.address}</p>
            <p className="text-[13px] text-muted">{shop.phone}</p>
          </div>
          <div className="text-right">
            <p className="font-bold">{sale.invoiceNo}</p>
            <p className="text-[13px] text-muted">{fmtDate(sale.date)}</p>
            {sale.status === 'returned' && <span className="badge badge-danger mt-1">Returned</span>}
          </div>
        </div>
        <p className="text-[13.5px] mt-3">Customer: <b>{sale.customerName}</b> · Payment: <b>{sale.paymentMethod}</b> · Served by: {sale.cashier}</p>
        <div className="tbl-wrap mt-2">
          <table className="tbl">
            <thead><tr><th>Item</th><th className="text-right">Qty</th><th className="text-right">Rate</th><th className="text-right">Amount</th></tr></thead>
            <tbody>
              {sale.items.map((l, i) => (
                <tr key={i}>
                  <td className="font-medium">{l.name}</td>
                  <td className="num text-right">{l.qty}</td>
                  <td className="num text-right">{taka(l.price)}</td>
                  <td className="num text-right font-semibold">{taka(l.qty * l.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="ml-auto max-w-[260px] mt-3 space-y-1.5 text-[14px]">
          <div className="flex justify-between"><span className="text-muted">{t.subtotal}</span><span className="money">{taka(sale.subtotal)}</span></div>
          {sale.discount > 0 && <div className="flex justify-between"><span className="text-muted">{t.discount}</span><span className="money">− {taka(sale.discount)}</span></div>}
          <div className="flex justify-between font-extrabold text-[16px] border-t border-line pt-2"><span>{t.total}</span><span className="money">{taka(sale.total)}</span></div>
          <div className="flex justify-between"><span className="text-muted">{t.paidNow}</span><span className="money">{taka(sale.paid)}</span></div>
          <div className="flex justify-between font-bold text-warn"><span>{t.due}</span><span className="money">{taka(sale.due)}</span></div>
        </div>
        <div className="flex flex-wrap justify-between gap-2 mt-5 pt-3 border-t border-line">
          <p className="text-[12px] text-muted">ধন্যবাদ, আবার আসবেন।</p>
          <p className="text-[12px] text-muted">Software by <span className="font-bold text-accent-dark">Abdullah Al Hadi</span> · HisabPro ERP demo · Sample data</p>
        </div>
      </div>
      <div className="no-print flex gap-2 mt-4">
        <button className="btn btn-primary flex-1" onClick={() => window.print()}><Icon name="print" size={18} /> {t.print}</button>
        <button className="btn btn-ghost" onClick={onClose}>{t.close}</button>
      </div>
    </Modal>
  );
}
