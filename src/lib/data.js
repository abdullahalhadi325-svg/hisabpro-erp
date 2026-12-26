// Seed data, i18n dictionary, permissions, and the data-layer abstraction.
// The store persists to localStorage today; docs/supabase-schema.sql is the
// production design and the interface below (load/save/reset) is what a
// Supabase adapter will implement after Hadi's verdict. No live backend yet.
import { cartTotals, paymentSplit } from './calc.js';

export const PERMISSIONS = {
  owner:   { modules: ['dashboard','pos','products','purchases','customers','sales','expenses','reports','settings'], canDelete: true,  canReturn: true,  seeProfit: true },
  manager: { modules: ['dashboard','pos','products','purchases','customers','sales','expenses','reports'],            canDelete: false, canReturn: true,  seeProfit: true },
  cashier: { modules: ['dashboard','pos','products','customers','sales'],                                                 canDelete: false, canReturn: false, seeProfit: false },
};

export const T = {
  en: {
    concept: 'Concept Project', sampleData: 'Sample data — every number here is demo data',
    pickRole: 'Choose a role to enter the demo', noPassword: 'No password needed. Each role sees only what that staff member should see.',
    owner: 'Owner', manager: 'Manager', cashier: 'Cashier',
    ownerDesc: 'Full access: profit, reports, purchases, staff & settings',
    managerDesc: 'Runs the shop day to day. No settings, no deletes',
    cashierDesc: 'POS billing, stock view, due collection. No profit or reports',
    dashboard: 'Dashboard', pos: 'POS Billing', products: 'Products', purchases: 'Purchases',
    customers: 'Customers', sales: 'Sales', expenses: 'Expenses', reports: 'Reports', settings: 'Settings',
    todaySales: "Today's sales", totalDue: 'Customer due', lowStock: 'Low stock items', profit7: 'Net profit (7 days)',
    salesChart: 'Sales — last 7 days', recentSales: 'Recent sales', topProducts: 'Top products',
    search: 'Search…', add: 'Add', save: 'Save', cancel: 'Cancel', edit: 'Edit', resetDemo: 'Reset demo',
    tour: 'Guided tour', tourSub: 'Try the full flow in five steps',
    tour1: 'Make a sale in POS (try partial payment)', tour2: 'Check stock went down in Products',
    tour3: 'Collect a customer due', tour4: 'See dashboard / report change', tour5: 'Open & print an invoice',
    language: 'বাংলা', switchRole: 'Switch role', walkIn: 'Walk-in customer',
    completeSale: 'Complete sale', cart: 'Cart', discount: 'Discount', paidNow: 'Paid now', due: 'Due',
    subtotal: 'Subtotal', total: 'Total', invoice: 'Invoice', print: 'Print', close: 'Close',
    collectDue: 'Collect due', viewAll: 'View all', items: 'items', inStock: 'in stock',
  },
  bn: {
    concept: 'Concept Project', sampleData: 'Sample data — এখানকার সব সংখ্যাই demo data',
    pickRole: 'Demo-তে ঢুকতে একটা role বেছে নাও', noPassword: 'Password লাগবে না। প্রতিটা role শুধু তার কাজের অংশটাই দেখবে।',
    owner: 'মালিক (Owner)', manager: 'ম্যানেজার (Manager)', cashier: 'ক্যাশিয়ার (Cashier)',
    ownerDesc: 'সব access: profit, report, purchase, staff ও settings',
    managerDesc: 'প্রতিদিনের দোকান চালায়। Settings আর delete নেই',
    cashierDesc: 'POS billing, stock দেখা, বাকি আদায়। Profit/report নেই',
    dashboard: 'Dashboard', pos: 'POS বিলিং', products: 'পণ্য (Products)', purchases: 'কেনাকাটা (Purchases)',
    customers: 'ক্রেতা (Customers)', sales: 'বিক্রি (Sales)', expenses: 'খরচ (Expenses)', reports: 'রিপোর্ট (Reports)', settings: 'Settings',
    todaySales: 'আজকের বিক্রি', totalDue: 'ক্রেতার বাকি', lowStock: 'Stock কম এমন পণ্য', profit7: 'Net profit (৭ দিন)',
    salesChart: 'বিক্রি — শেষ ৭ দিন', recentSales: 'সাম্প্রতিক বিক্রি', topProducts: 'সবচেয়ে বেশি বিক্রিত পণ্য',
    search: 'খুঁজুন…', add: 'যোগ করুন', save: 'Save', cancel: 'বাতিল', edit: 'Edit', resetDemo: 'Demo reset',
    tour: 'Guided tour', tourSub: 'পাঁচ ধাপে পুরো flow-টা দেখুন',
    tour1: 'POS-এ একটা বিক্রি করুন (আংশিক payment দিয়ে দেখুন)', tour2: 'Products-এ stock কমেছে কিনা দেখুন',
    tour3: 'একজন ক্রেতার বাকি আদায় করুন', tour4: 'Dashboard / report-এর বদল দেখুন', tour5: 'Invoice খুলে print করুন',
    language: 'English', switchRole: 'Role বদলান', walkIn: 'সাধারণ ক্রেতা (Walk-in)',
    completeSale: 'বিক্রি সম্পন্ন করুন', cart: 'Cart', discount: 'ছাড় (Discount)', paidNow: 'এখন পরিশোধ', due: 'বাকি',
    subtotal: 'Subtotal', total: 'মোট', invoice: 'Invoice', print: 'Print', close: 'বন্ধ করুন',
    collectDue: 'বাকি আদায়', viewAll: 'সব দেখুন', items: 'টি পণ্য', inStock: 'stock-এ আছে',
  },
};

const P = (id, sku, name, bn, category, unit, cost, price, stock, reorder) =>
  ({ id, sku, name, bn, category, unit, cost, price, stock, reorder, archived: false });

export function seedState(now = new Date()) {
  const products = [
    P('p1','RICE-25','Miniket Rice 25kg','মিনিকেট চাল ২৫ কেজি','Grocery','bag',1650,1850,42,10),
    P('p2','OIL-5L','Soybean Oil 5L','সয়াবিন তেল ৫ লিটার','Grocery','bottle',820,920,8,12),
    P('p3','SUGAR-1','Sugar 1kg','চিনি ১ কেজি','Grocery','kg',118,135,120,30),
    P('p4','DAL-1','Masoor Dal 1kg','মসুর ডাল ১ কেজি','Grocery','kg',128,150,64,20),
    P('p5','FLOUR-2','Atta 2kg','আটা ২ কেজি','Grocery','pack',105,125,5,15),
    P('p6','TEA-400','Tea Leaf 400g','চা পাতা ৪০০ গ্রাম','Grocery','pack',210,260,38,10),
    P('p7','MILK-500','Powder Milk 500g','গুঁড়া দুধ ৫০০ গ্রাম','Grocery','pack',385,450,22,8),
    P('p8','EGG-30','Eggs 30 pcs (tray)','ডিম ৩০টি (ট্রে)','Fresh','tray',330,390,26,8),
    P('p9','ONION-1','Onion 1kg','পেঁয়াজ ১ কেজি','Fresh','kg',62,80,90,25),
    P('p10','POTATO-1','Potato 1kg','আলু ১ কেজি','Fresh','kg',38,50,140,40),
    P('p11','SOAP-100','Bathing Soap 100g','গোসলের সাবান ১০০ গ্রাম','Household','pcs',42,55,96,24),
    P('p12','DET-1K','Detergent Powder 1kg','ডিটারজেন্ট পাউডার ১ কেজি','Household','pack',165,195,31,10),
    P('p13','SHAM-340','Shampoo 340ml','শ্যাম্পু ৩৪০ মিলি','Personal Care','bottle',240,295,17,6),
    P('p14','TPASTE-200','Toothpaste 200g','টুথপেস্ট ২০০ গ্রাম','Personal Care','pcs',145,175,44,12),
    P('p15','BISC-300','Cream Biscuit 300g','ক্রিম বিস্কুট ৩০০ গ্রাম','Snacks','pack',58,75,73,20),
    P('p16','NOOD-8','Instant Noodles 8 pack','ইনস্ট্যান্ট নুডলস ৮ প্যাক','Snacks','pack',150,185,4,12),
    P('p17','DRINK-2L','Soft Drink 2L','কোমল পানীয় ২ লিটার','Beverage','bottle',95,120,58,15),
    P('p18','WATER-5L','Drinking Water 5L','খাবার পানি ৫ লিটার','Beverage','jar',55,70,35,10),
  ];
  const customers = [
    { id:'c1', name:'Rahim Uddin', phone:'01712-345678', area:'Kulaura Bazar', openingDue: 2400 },
    { id:'c2', name:'Fatema Begum', phone:'01819-223344', area:'Station Road', openingDue: 0 },
    { id:'c3', name:'Hotel Al-Noor', phone:'01611-556677', area:'College Road', openingDue: 12500 },
    { id:'c4', name:'Karim Sheikh', phone:'01914-778899', area:'North Bazar', openingDue: 850 },
    { id:'c5', name:'Shirin Akter', phone:'01515-334455', area:'Upazila Para', openingDue: 0 },
    { id:'c6', name:'Maa Tea Stall', phone:'01720-990011', area:'Bus Stand', openingDue: 3200 },
    { id:'c7', name:'Jamal Hossain', phone:'01833-121212', area:'South Para', openingDue: 0 },
    { id:'c8', name:'Nasrin Sultana', phone:'01625-454545', area:'Hospital Road', openingDue: 1500 },
  ];
  const suppliers = [
    { id:'s1', name:'Sylhet Wholesale Traders', phone:'01711-000111', area:'Sylhet', openingDue: 45000 },
    { id:'s2', name:'Moulvibazar Distribution', phone:'01822-000222', area:'Moulvibazar', openingDue: 0 },
    { id:'s3', name:'Fresh Agro Supply', phone:'01933-000333', area:'Kulaura', openingDue: 6800 },
    { id:'s4', name:'City Consumer Goods', phone:'01644-000444', area:'Dhaka', openingDue: 0 },
    { id:'s5', name:'Local Egg & Poultry', phone:'01555-000555', area:'Kulaura Bazar', openingDue: 2100 },
  ];
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  const day = (offset, hour = 11) => { const d = new Date(now); d.setDate(d.getDate() - offset); d.setHours(hour, 15, 0, 0); return d.toISOString(); };
  let inv = 1000;
  const sale = (offset, hour, customerId, lines, discount, paidRatio, method, cashier) => {
    const items = lines.map(([pid, qty]) => ({ productId: pid, name: byId[pid].name, category: byId[pid].category, qty, price: byId[pid].price, cost: byId[pid].cost }));
    const t = cartTotals(items, discount);
    const paid = Math.round(t.total * paidRatio);
    const split = paymentSplit(t.total, paid);
    inv += 1;
    return {
      id: 'sale-' + inv, invoiceNo: 'INV-' + inv, date: day(offset, hour),
      customerId, customerName: customerId ? customers.find((c) => c.id === customerId).name : 'Walk-in customer',
      items, subtotal: t.subtotal, discount: t.discount, total: t.total,
      paid: split.paid, due: split.due, paymentMethod: method, status: 'completed', cashier,
    };
  };
  const sales = [
    sale(6, 10, 'c3', [['p1',4],['p2',6],['p8',5]], 200, 0.6, 'Bank', 'Manager'),
    sale(6, 13, null, [['p15',3],['p17',2]], 0, 1, 'Cash', 'Cashier'),
    sale(5, 9,  'c6', [['p6',4],['p7',2],['p3',5]], 50, 0.5, 'bKash', 'Cashier'),
    sale(5, 16, 'c1', [['p1',1],['p9',3],['p10',5]], 0, 0.7, 'Cash', 'Cashier'),
    sale(4, 11, null, [['p11',6],['p12',2],['p14',2]], 30, 1, 'Cash', 'Manager'),
    sale(4, 15, 'c4', [['p2',2],['p4',4]], 0, 0.5, 'Cash', 'Cashier'),
    sale(3, 10, 'c3', [['p1',6],['p8',8],['p9',10],['p10',20]], 300, 0.5, 'Bank', 'Manager'),
    sale(3, 17, null, [['p16',4],['p15',6]], 0, 1, 'bKash', 'Cashier'),
    sale(2, 9,  'c8', [['p13',1],['p14',2],['p11',4]], 0, 0.6, 'Cash', 'Cashier'),
    sale(2, 14, 'c2', [['p3',2],['p4',2],['p6',1]], 0, 1, 'Cash', 'Cashier'),
    sale(1, 10, 'c6', [['p6',6],['p7',3]], 100, 0.4, 'bKash', 'Manager'),
    sale(1, 16, null, [['p17',6],['p18',4]], 0, 1, 'Cash', 'Cashier'),
    sale(0, 9,  'c1', [['p2',1],['p5',2],['p3',3]], 0, 0.5, 'Cash', 'Cashier'),
    sale(0, 11, null, [['p8',1],['p15',2],['p17',1]], 0, 1, 'bKash', 'Cashier'),
    sale(0, 12, 'c5', [['p12',1],['p11',3]], 20, 1, 'Cash', 'Manager'),
  ];
  const purchases = [
    { id:'pur-1', date: day(6, 8), supplierId:'s1', productId:'p1', productName: byId.p1.name, qty:50, cost:1650, total:82500, paid:50000, due:32500, status:'completed' },
    { id:'pur-2', date: day(4, 8), supplierId:'s3', productId:'p9', productName: byId.p9.name, qty:100, cost:62, total:6200, paid:6200, due:0, status:'completed' },
    { id:'pur-3', date: day(3, 8), supplierId:'s5', productId:'p8', productName: byId.p8.name, qty:40, cost:330, total:13200, paid:10000, due:3200, status:'completed' },
    { id:'pur-4', date: day(1, 8), supplierId:'s2', productId:'p12', productName: byId.p12.name, qty:36, cost:165, total:5940, paid:5940, due:0, status:'completed' },
    { id:'pur-5', date: day(0, 8), supplierId:'s4', productId:'p17', productName: byId.p17.name, qty:60, cost:95, total:5700, paid:3000, due:2700, status:'completed' },
  ];
  const expenses = [
    { id:'e1', date: day(5, 18), category:'Transport', amount:800, note:'Sylhet theke mal ana' },
    { id:'e2', date: day(4, 18), category:'Electricity', amount:1850, note:'Monthly bill' },
    { id:'e3', date: day(2, 18), category:'Staff food', amount:600, note:'Dupurer khabar' },
    { id:'e4', date: day(1, 18), category:'Packaging', amount:450, note:'Poly bag o carton' },
    { id:'e5', date: day(0, 18), category:'Transport', amount:450, note:'Local delivery' },
    { id:'e6', date: day(0, 19), category:'Mobile recharge', amount:300, note:'Shop phone' },
  ];
  const payments = [
    { id:'pay-1', date: day(2, 12), type:'customer', partyId:'c3', amount:8000, method:'Bank', note:'Due collection' },
    { id:'pay-2', date: day(1, 12), type:'customer', partyId:'c1', amount:1000, method:'bKash', note:'Due collection' },
    { id:'pay-3', date: day(3, 12), type:'supplier', partyId:'s1', amount:20000, method:'Bank', note:'Supplier payment' },
  ];
  return {
    shop: { name: 'Rahman General Store', address: 'Station Road, Kulaura, Moulvibazar', phone: '01700-000000' },
    products, customers, suppliers, sales, purchases, expenses, payments,
    staff: [
      { id:'st1', name:'Demo Owner', role:'owner', phone:'01700-000001', active:true },
      { id:'st2', name:'Demo Manager', role:'manager', phone:'01700-000002', active:true },
      { id:'st3', name:'Demo Cashier', role:'cashier', phone:'01700-000003', active:true },
    ],
    tour: { sale:false, stock:false, due:false, report:false, invoice:false },
    seq: { invoice: inv, purchase: 5, payment: 3 },
  };
}

// --- data-layer abstraction (local adapter) ---
const KEY = 'hisabpro-erp-demo-v1';
export const dataLayer = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const parsed = JSON.parse(raw); if (parsed && parsed.products) return parsed; }
    } catch { /* corrupted storage falls back to seed */ }
    return seedState();
  },
  save(state) { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full/blocked: demo keeps working in memory */ } },
  reset() { const fresh = seedState(); this.save(fresh); return fresh; },
};
