import { useState } from 'react';
import { BanknoteIcon, EditIcon, PackageIcon, PlusIcon, ReceiptTextIcon, ShapesIcon, TrashIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import { CATEGORIES, useExpenses } from '../../pages/reports/Expenses';
import { rs, short, pct } from '../../pages/reports/shared';
import { Notice } from '../manage/MenuManager.jsx';
import { PageHeading, StatCard } from '../pos/parts.jsx';
import { EmptyRow, ReportCard, Share } from './ui.jsx';

const R = 'text-right tabular-nums whitespace-nowrap';

// Expenses in the new design: the same form, figures and saving as pages/reports/Expenses.jsx
export default function Expenses() {
  const { report, list, form, editId, msg, set, save, edit, remove, total, cats, cancelEdit } = useExpenses();
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    await save();
    setBusy(false);
  };
  const confirmDelete = async () => {
    setBusy(true);
    try { await remove(toDelete, false); } finally { setBusy(false); setToDelete(null); }
  };

  return (
    <>
      <PageHeading title="Expenses" sub="Kharche likhein: groceries, salary, bill, rent…" />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Total Expenses" icon={ReceiptTextIcon} value={rs(total)} sub={`${list.length} entries`} />
        <StatCard title="Biggest expense" icon={PackageIcon} value={cats[0] ? rs(cats[0].amount) : '-'} sub={cats[0]?.category || ''} />
        <StatCard title="Sales (same period)" icon={BanknoteIcon} value={rs(report.summary.sales)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ReportCard title={editId ? 'Edit expense' : 'New expense'} icon={editId ? EditIcon : PlusIcon} className="exp-form no-print scroll-mt-20">
          <form className="grid gap-4" onSubmit={submit}>
            <div className="grid gap-2">
              <Label htmlFor="exp-date">Date</Label>
              <Input id="exp-date" type="date" value={form.expense_date} onChange={set('expense_date')} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="exp-cat">Category</Label>
              <Input id="exp-cat" list="nx-exp-cats" placeholder="e.g. Groceries" value={form.category} onChange={set('category')} />
              <datalist id="nx-exp-cats">{CATEGORIES.map(c => <option key={c} value={c} />)}</datalist>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="exp-detail">Detail (optional)</Label>
              <Input id="exp-detail" placeholder="e.g. 20kg chicken, 5L oil" value={form.description} onChange={set('description')} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="exp-amount">Amount (Rs)</Label>
              <Input id="exp-amount" type="number" inputMode="numeric" min="1" value={form.amount} onChange={set('amount')} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={busy}>{editId ? 'Update' : <><PlusIcon />Add Expense</>}</Button>
              {editId && <Button type="button" variant="outline" onClick={cancelEdit}>Cancel</Button>}
            </div>
            <Notice text={msg} />
          </form>
        </ReportCard>

        <ReportCard title="Expenses by category" icon={ShapesIcon}>
          <Table>
            <TableHeader><TableRow><TableHead>Category</TableHead><TableHead className="text-right">Entries</TableHead><TableHead className="text-right">Amount</TableHead><TableHead>Share</TableHead></TableRow></TableHeader>
            <TableBody>
              {cats.map(c => (
                <TableRow key={c.category}>
                  <TableCell className="font-medium">{c.category}</TableCell>
                  <TableCell className={R}>{c.entries}</TableCell>
                  <TableCell className={R}>{rs(c.amount)}</TableCell>
                  <TableCell><Share value={c.amount} max={total} pct={pct(c.amount, total)} /></TableCell>
                </TableRow>
              ))}
              {!cats.length && <EmptyRow cols={4}>No expenses in this period</EmptyRow>}
            </TableBody>
            {cats.length > 0 && (
              <TableFooter><TableRow><TableCell>Total</TableCell><TableCell className={R}>{list.length}</TableCell><TableCell className={R}>{rs(total)}</TableCell><TableCell /></TableRow></TableFooter>
            )}
          </Table>
        </ReportCard>
      </div>

      <ReportCard title="All expenses" icon={ReceiptTextIcon}>
        <Table>
          <TableHeader>
            <TableRow><TableHead>Date</TableHead><TableHead>Category</TableHead><TableHead className="hidden sm:table-cell">Detail</TableHead><TableHead className="text-right">Amount</TableHead><TableHead className="no-print w-24" /></TableRow>
          </TableHeader>
          <TableBody>
            {list.map(x => (
              <TableRow key={x.id} data-state={editId === x.id ? 'selected' : undefined}>
                <TableCell>{short(x.expense_date)}</TableCell>
                <TableCell className="font-medium">{x.category}</TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">{x.description || '-'}</TableCell>
                <TableCell className={R}>{rs(x.amount)}</TableCell>
                <TableCell className="no-print">
                  <div className="flex justify-end gap-1">
                    <Button size="icon" variant="ghost" title="Edit" aria-label="Edit" onClick={() => edit(x)}><EditIcon /></Button>
                    <Button size="icon" variant="ghost" title="Delete" aria-label="Delete" className="text-destructive hover:text-destructive" onClick={() => setToDelete(x)}><TrashIcon /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {!list.length && <EmptyRow cols={5}>No expenses recorded yet. Add one with the form above.</EmptyRow>}
          </TableBody>
        </Table>
      </ReportCard>

      <Dialog open={!!toDelete} onOpenChange={(o) => !o && !busy && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete expense?</DialogTitle>
            <DialogDescription>{toDelete && `${toDelete.category} · ${rs(toDelete.amount)} · ${short(toDelete.expense_date)}`}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToDelete(null)} disabled={busy}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={busy}><TrashIcon />Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
