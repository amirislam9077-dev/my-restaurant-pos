import { useState } from 'react';
import { EditIcon, PlusIcon, TrashIcon, UsersIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

import { useWaiters } from '../../pages/admin/Waiters';
import { Empty, PageHeading } from '../pos/parts.jsx';
import { Notice } from './MenuManager.jsx';

// Waiters in the new design, from Kasirku's admin categories page (a table + Add / Edit / Delete dialogs).
// Same saving rules as pages/admin/Waiters.jsx (useWaiters).
export default function Waiters() {
  const w = useWaiters();
  const { waiters, form, editId, msg, setField } = w;
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const openAdd = () => { w.startAdd(); setFormOpen(true); };
  const openEdit = (x) => { w.edit(x); setFormOpen(true); };
  const submit = async (e) => {
    e.preventDefault();
    if (await w.save()) setFormOpen(false);
  };
  const confirmDelete = async () => {
    const x = deleting;
    setDeleting(null);
    await w.remove(x, false);
  };

  return (
    <>
      <PageHeading title="Waiters" sub="Dine-In order par waiter chunne ke liye list">
        <Button onClick={openAdd}><PlusIcon />Add waiter</Button>
      </PageHeading>

      {!formOpen && <Notice text={msg} />}

      {waiters.length > 0 ? (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Naam</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {waiters.map((x) => (
                <TableRow key={x.id} className={cn(!x.active && 'opacity-60')}>
                  <TableCell className="font-medium">{x.name}</TableCell>
                  <TableCell className="tabular-nums">{x.phone || '—'}</TableCell>
                  <TableCell>
                    {x.active
                      ? <Badge className="border-transparent bg-status-good text-white">Active</Badge>
                      : <Badge variant="secondary">Inactive</Badge>}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEdit(x)}><EditIcon />Edit</Button>
                      <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" aria-label={`${x.name} hatayein`} onClick={() => setDeleting(x)}>
                        <TrashIcon />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <Empty icon={UsersIcon} title="Abhi koi waiter nahi" sub="Add waiter se pehla waiter banayein" />
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit waiter' : 'Add waiter'}</DialogTitle>
            <DialogDescription>Active waiter Dine-In order ki list mein dikhta hai</DialogDescription>
          </DialogHeader>
          <form id="waiter-form" className="space-y-4" onSubmit={submit}>
            <div className="space-y-2">
              <Label htmlFor="w-name">Naam *</Label>
              <Input id="w-name" autoFocus value={form.name} onChange={(e) => setField('name', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="w-phone">Phone <span className="font-normal text-muted-foreground">(optional)</span></Label>
              <Input id="w-phone" type="tel" inputMode="tel" value={form.phone} onChange={(e) => setField('phone', e.target.value)} />
            </div>
            <div className="flex items-center gap-3">
              <Checkbox id="w-active" checked={form.active} onCheckedChange={(v) => setField('active', v === true)} />
              <Label htmlFor="w-active">Active (list mein dikhe)</Label>
            </div>
            <Notice text={msg} />
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="waiter-form">{editId ? 'Update' : 'Add waiter'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Waiter hatayein?</DialogTitle>
            <DialogDescription>
              "{deleting?.name}" list se hat jayega. Agar is ke purane orders hain to hatane ki jagah inactive ho jayega.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete}><TrashIcon />Hatayein</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
