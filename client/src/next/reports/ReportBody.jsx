import { CalendarDaysIcon, InboxIcon, Loader2Icon } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { prettyDate } from '../../pages/reports/ReportsLayout';
import { Notice } from '../manage/MenuManager.jsx';

// New design: what sits above every report page (date line, error, loading, empty-period hint)
export default function ReportBody({ from, to, report, error, presets, setRange, children }) {
  return (
    <>
      <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <CalendarDaysIcon className="size-4" />
        {from === to ? prettyDate(from) : `${prettyDate(from)} – ${prettyDate(to)}`}
      </p>
      <Notice text={error} />
      {!report && !error && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2Icon className="size-4 animate-spin" />Loading...</p>
      )}
      {/* Empty period (e.g. "Today" before the first sale): say so and offer wider ranges */}
      {report && !report.summary.orders && !report.summary.expenses && (
        <div className="no-print flex flex-col gap-3 rounded-xl border border-dashed p-4 sm:flex-row sm:items-center">
          <span className="flex items-center gap-2 text-sm"><InboxIcon className="size-4 text-muted-foreground" />In tarikhon mein koi sale nahi hui. Pichhli sale dekhne ke liye:</span>
          <div className="flex flex-wrap gap-2">
            {presets.filter(([key]) => ['7days', 'month', 'lastmonth'].includes(key)).map(([key, label, fn]) => (
              <Button key={key} size="sm" variant="outline" onClick={() => setRange(...fn())}>{label}</Button>
            ))}
          </div>
        </div>
      )}
      {children}
    </>
  );
}
