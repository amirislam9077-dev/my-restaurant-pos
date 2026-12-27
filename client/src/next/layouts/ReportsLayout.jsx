import { useEffect, useState, useCallback, Suspense } from 'react';
import { Outlet, useNavigate, useSearchParams } from 'react-router-dom';

import { api, auth } from '../../api';
import { PRESETS, todayYmd } from '../../lib/reports';
import ReportsFrame from '../ReportsFrame.jsx';
import ReportBody from '../reports/ReportBody.jsx';

// Owner reports: sidebar + one date range shared by every report page (kept in the URL ?from=&to=)
export default function ReportsLayout() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const from = params.get('from') || todayYmd();
  const to = params.get('to') || from;
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  // reload() keeps the page on screen (used after adding an expense)
  const load = useCallback(() => {
    api.report(from, to).then(r => { setReport(r); setError(''); }).catch(e => setError(e.message));
  }, [from, to]);
  // New date range: show Loading... instead of the previous range's numbers
  useEffect(() => { setReport(null); load(); }, [load]);

  const setRange = (f, t) => setParams({ from: f, to: t }, { replace: true });
  const active = PRESETS.find(([, , fn]) => { const [f, t] = fn(); return f === from && t === to; })?.[0];
  const logout = () => { auth.logout(); navigate('/login'); };

  return (
    <ReportsFrame from={from} to={to} presets={PRESETS} active={active} setRange={setRange} user={auth.user()} onLogout={logout}>
      <ReportBody from={from} to={to} report={report} error={error} presets={PRESETS} setRange={setRange}>
        <Suspense fallback={null}>
          {report && <Outlet context={{ report, from, to, reload: load }} />}
        </Suspense>
      </ReportBody>
    </ReportsFrame>
  );
}
