import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api } from '../api';
import { trendSummary } from '../lib/reports';

// Scale page: every paid sale as charts (daily, monthly, peak hours, peak days) + item-wise table
// Data shared with the new design (next/reports/ScaleReport.jsx)
export function useScaleReport() {
  const { from, to } = useOutletContext();
  const scope = 'all';
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    api.trends(from, to, scope).then(setData).catch(e => setError(e.message));
  }, [from, to, scope]);

  const scopeLabel = 'Sale';
  const sum = data && trendSummary(data);
  const orders = data ? data.daily.reduce((s, d) => s + d.orders, 0) : 0;
  const activeDays = data ? data.daily.filter(d => d.sales).length : 0;
  const thisMonth = data?.monthly[data.monthly.length - 1];
  const maxItem = data ? Math.max(0, ...data.items.map(i => i.sales)) : 0;
  return { scope, data, error, sum, orders, activeDays, thisMonth, maxItem };
}
