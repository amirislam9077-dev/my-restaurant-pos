import { money } from '../orderTypes';

// Number and date helpers shared by the report pages

// Fixed colors per entity (validated categorical slots 1 & 2; profit/loss = diverging blue/red)
export const COLORS = { sales: '#2a78d6', expenses: '#eb6834', profit: '#2a78d6', loss: '#e34948' };

export const short = (s) => new Date(s + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
export const pct = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);
export const rs = (n) => money(Math.round(n));

const ymd = (d) => d.toLocaleDateString('en-CA'); // YYYY-MM-DD, local time
const shift = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return ymd(d); };
export const todayYmd = () => shift(0);

// Quick date ranges for the filter row
export const PRESETS = [
  ['today', 'Today', () => [shift(0), shift(0)]],
  ['yesterday', 'Yesterday', () => [shift(-1), shift(-1)]],
  ['7days', 'Last 7 days', () => [shift(-6), shift(0)]],
  ['month', 'This month', () => { const d = new Date(); return [ymd(new Date(d.getFullYear(), d.getMonth(), 1)), shift(0)]; }],
  ['lastmonth', 'Last month', () => {
    const d = new Date();
    return [ymd(new Date(d.getFullYear(), d.getMonth() - 1, 1)), ymd(new Date(d.getFullYear(), d.getMonth(), 0))];
  }],
];

export const prettyDate = (s) => new Date(s + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const hourLabel = (h) => `${((h + 11) % 12) + 1}${h < 12 ? 'am' : 'pm'}`;
export const hourRange = (h) => `${hourLabel(h)} – ${hourLabel((h + 1) % 24)}`;
export const monthLabel = (m) => new Date(m + '-01T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });

// Peak hours and weekdays ranked by sales (only ones that had sales)
export function trendSummary(data) {
  const total = data.daily.reduce((s, d) => s + d.sales, 0);
  const peaks = [...data.byHour].filter(h => h.sales).sort((a, b) => b.sales - a.sales);
  const week = [...data.byWeekday.slice(1), data.byWeekday[0]]; // Monday first
  const bestDays = [...week].filter(w => w.sales).sort((a, b) => b.sales - a.sales);
  return { total, peaks, week, bestDays };
}

// Item, category and hour figures, shared with the new design (next/reports/SalesReport.jsx)
export function salesBreakdown(report) {
  const { items, byHour } = report;
  const maxItem = Math.max(0, ...items.map(i => i.revenue));
  const categories = Object.values(items.reduce((acc, i) => {
    acc[i.category] = acc[i.category] || { category: i.category, qty: 0, revenue: 0 };
    acc[i.category].qty += i.qty;
    acc[i.category].revenue += i.revenue;
    return acc;
  }, {})).sort((a, b) => b.revenue - a.revenue);
  const hours = Array.from({ length: 24 }, (_, h) => byHour.find(x => x.hour === h) || { hour: h, orders: 0, sales: 0 })
    .filter(h => h.hour >= Math.min(...byHour.map(x => x.hour), 12) && h.hour <= Math.max(...byHour.map(x => x.hour), 12));
  return { maxItem, categories, hours };
}
