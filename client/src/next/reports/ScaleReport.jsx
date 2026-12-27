import {
  BanknoteIcon, CalendarClockIcon, CalendarDaysIcon, CalendarRangeIcon, ClockIcon, Loader2Icon, TrendingUpIcon, UtensilsCrossedIcon,
} from 'lucide-react';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import { WEEKDAYS, hourLabel, hourRange, monthLabel, trendSummary } from '../../components/TrendCharts';
import { useScaleReport } from '../../pages/reports/ScaleReport';
import { rs, short, pct } from '../../pages/reports/shared';
import { Notice } from '../manage/MenuManager.jsx';
import { PageHeading, StatCard } from '../pos/parts.jsx';
import { EmptyRow, RankList, ReportCard, SalesBars, Share } from './ui.jsx';

// Daily, monthly, peak-hour and peak-day charts (same data as components/TrendCharts.jsx)
function Trends({ data }) {
  const { total, peaks, week, bestDays } = trendSummary(data);
  const withSales = data.byHour.filter(h => h.sales).map(h => h.hour);
  const hours = withSales.length ? data.byHour.slice(Math.min(...withSales), Math.max(...withSales) + 1) : [];

  return (
    <>
      <ReportCard title="Daily sale" icon={CalendarDaysIcon}>
        <SalesBars data={data.daily.map(d => ({ label: short(d.day), tip: `${short(d.day)} · ${d.orders} orders`, value: d.sales }))} />
      </ReportCard>

      <ReportCard title="Monthly sale" icon={CalendarRangeIcon} hint="Pichhle 12 mahine">
        <SalesBars data={data.monthly.map(m => ({ label: monthLabel(m.month), tip: `${monthLabel(m.month)} · ${m.orders} orders`, value: m.sales }))} />
      </ReportCard>

      <ReportCard title="Peak hours" icon={ClockIcon} hint="Kis waqt zyada sale hoti hai">
        {hours.length > 0 ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
            <SalesBars data={hours.map(h => ({ label: hourLabel(h.hour), tip: `${hourRange(h.hour)} · ${h.orders} orders`, value: h.sales }))} />
            <RankList rows={peaks.slice(0, 5).map(h => ({
              key: h.hour, title: hourRange(h.hour), sub: `${rs(h.sales)} · ${h.orders} orders · ${pct(h.sales, total)}%`,
            }))} />
          </div>
        ) : <p className="text-sm text-muted-foreground">In tarikhon mein koi sale nahi</p>}
      </ReportCard>

      <ReportCard title="Peak days" icon={CalendarClockIcon} hint="Kis din zyada sale hoti hai">
        <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
          <SalesBars data={week.map(w => ({ label: WEEKDAYS[w.dow - 1].slice(0, 3), tip: `${WEEKDAYS[w.dow - 1]} · ${w.orders} orders · ${w.days} din`, value: w.sales }))} />
          <RankList empty="In tarikhon mein koi sale nahi" rows={bestDays.map(w => ({
            key: w.dow, title: WEEKDAYS[w.dow - 1], sub: `${rs(w.sales)} · avg. ${rs(w.sales / w.days)} per din`,
          }))} />
        </div>
      </ReportCard>
    </>
  );
}

// Scale page in the new design: every paid sale as charts + item-wise table (same data as pages/reports/ScaleReport.jsx)
export default function ScaleReport() {
  const { data, error, sum, orders, activeDays, thisMonth, maxItem } = useScaleReport();

  return (
    <>
      <PageHeading title="Sales Report at Scale" sub="Har paid sale: din, mahine, waqt aur item ke hisaab se" />
      {error && <Notice text={error} />}
      {!data && !error && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2Icon className="size-4 animate-spin" />Loading...</p>}
      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard title="Sale (chuni tarikhein)" icon={BanknoteIcon} value={rs(sum.total)} sub={`${orders} orders · ${activeDays} din`} />
            <StatCard title="Avg. per din" icon={TrendingUpIcon} value={rs(activeDays ? sum.total / activeDays : 0)} sub="sirf jin din sale hui" />
            <StatCard title="Is mahine" icon={CalendarRangeIcon} value={rs(thisMonth?.sales || 0)} sub={thisMonth ? monthLabel(thisMonth.month) : ''} />
            <StatCard title="Peak hour" icon={ClockIcon} value={sum.peaks[0] ? hourRange(sum.peaks[0].hour) : '-'} sub={sum.peaks[0] ? rs(sum.peaks[0].sales) : 'Abhi data nahi'} />
            <StatCard title="Peak day" icon={CalendarDaysIcon} value={sum.bestDays[0] ? WEEKDAYS[sum.bestDays[0].dow - 1] : '-'} sub={sum.bestDays[0] ? rs(sum.bestDays[0].sales) : 'Abhi data nahi'} />
          </div>

          <ReportCard title="Item-wise sale" icon={UtensilsCrossedIcon}>
            <Table>
              <TableHeader><TableRow><TableHead className="w-10">#</TableHead><TableHead>Item</TableHead><TableHead className="text-right">Qty</TableHead><TableHead className="text-right">Sale</TableHead><TableHead>Hissa</TableHead></TableRow></TableHeader>
              <TableBody>
                {data.items.map((i, n) => (
                  <TableRow key={i.id}>
                    <TableCell className="text-muted-foreground tabular-nums">{n + 1}</TableCell>
                    <TableCell className="font-medium">{i.name}</TableCell>
                    <TableCell className="text-right tabular-nums whitespace-nowrap">{i.soldBy === 'kg' ? `${i.kg.toFixed(3)} kg` : i.qty}</TableCell>
                    <TableCell className="text-right tabular-nums whitespace-nowrap">{rs(i.sales)}</TableCell>
                    <TableCell><Share value={i.sales} max={maxItem} pct={pct(i.sales, sum.total)} /></TableCell>
                  </TableRow>
                ))}
                {!data.items.length && <EmptyRow cols={5}>Abhi koi sale nahi</EmptyRow>}
              </TableBody>
            </Table>
          </ReportCard>

          {sum.total > 0 && <Trends data={data} />}
        </>
      )}
    </>
  );
}
