import { useState } from 'react';
import { CameraIcon, CheckCircle2Icon, CircleAlertIcon, EditIcon, EyeOffIcon, PlusIcon, SearchIcon, TrashIcon, UtensilsCrossedIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

import { useMenuManager } from '../../hooks/useMenuManager';
import { money } from '../../orderTypes';
import { ItemPhoto } from '../pos/MenuGrid.jsx';
import { Empty, PageHeading } from '../pos/parts.jsx';

// Page message: green for a saved / deleted item, red for an error
export function Notice({ text }) {
  if (!text) return null;
  const ok = /✅|ho gaya|hata diya|kar diya|saved/i.test(text);
  const Icon = ok ? CheckCircle2Icon : CircleAlertIcon;
  return (
    <p className={cn('flex items-center gap-2 rounded-lg border px-4 py-3 text-sm', ok ? 'border-status-good/40 text-status-good' : 'border-destructive/40 text-destructive')}>
      <Icon className="size-4 shrink-0" />{text.replace(/\s*✅\s*/u, '')}
    </p>
  );
}

// Menu items in the new design, from Kasirku's admin products page (pages/admin/products/index.tsx):
// search + category filter, product cards with photo, category badge, price, Edit / Delete, and Add / Edit / Delete
// dialogs. Logic in hooks/useMenuManager.js.
export default function MenuManager() {
  const m = useMenuManager();
  const { items, form, editId, msg, uploading, setField, pickImage, categories } = m;
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  // the form clears the message when it opens, so inside the dialog msg is only this form's error
  const openAdd = () => { m.startAdd(); setFormOpen(true); };
  const openEdit = (item) => { m.edit(item); setFormOpen(true); };
  const submit = async (e) => {
    e.preventDefault();
    if (await m.save()) setFormOpen(false);
  };
  const confirmDelete = async () => {
    const item = deleting;
    setDeleting(null);
    await m.remove(item, false);
  };

  const shown = items.filter((i) =>
    (category === 'all' || i.category === category) && i.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <PageHeading title="Menu" sub="Menu ke items: photo, naam, heading, qeemat aur website par dikhna">
        <Button onClick={openAdd}><PlusIcon />Add item</Button>
      </PageHeading>

      {!formOpen && <Notice text={msg} />}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-md flex-1">
          <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Item search karein…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full sm:w-[220px]"><SelectValue placeholder="Sab headings" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Sab headings</SelectItem>
            {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground sm:ml-auto">{shown.length} items</span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-4">
        {shown.map((i) => (
          <Card key={i.id} className={cn('gap-0 overflow-hidden py-0', !i.available && 'opacity-60')}>
            <div className="relative">
              <ItemPhoto item={i} className={cn('aspect-video', !i.available && 'grayscale')} />
              {!i.available && <Badge variant="secondary" className="absolute top-2 left-2"><EyeOffIcon />Hidden</Badge>}
              {i.old_price > i.price && (
                <Badge variant="destructive" className="absolute top-2 right-2">-{Math.round((1 - i.price / i.old_price) * 100)}%</Badge>
              )}
            </div>
            <CardHeader className="gap-1.5 px-3 pt-3 pb-2 sm:gap-2 sm:px-4 sm:pt-4">
              <CardTitle className="text-sm leading-snug sm:text-base">{i.name}</CardTitle>
              <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                <Badge variant="secondary" className="max-w-full truncate sm:max-w-[60%]">{i.category}</Badge>
                <span className="font-semibold text-status-good tabular-nums">
                  {money(i.price)}
                  {i.old_price > i.price && <s className="ml-1.5 text-xs font-normal text-muted-foreground">{money(i.old_price)}</s>}
                </span>
              </div>
              {i.description && <p className="line-clamp-2 text-xs text-muted-foreground">{i.description}</p>}
            </CardHeader>
            <CardContent className="mt-auto flex gap-1.5 px-3 pb-3 sm:gap-2 sm:px-4 sm:pb-4">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(i)} aria-label={`Edit ${i.name}`}><EditIcon />Edit</Button>
              {/* phones: the red trash button alone (no room for the word) */}
              <Button variant="destructive" size="sm" className="w-8 shrink-0 px-0 sm:w-auto sm:flex-1 sm:px-3" onClick={() => setDeleting(i)} aria-label={`Delete ${i.name}`}><TrashIcon /><span className="hidden sm:inline">Delete</span></Button>
            </CardContent>
          </Card>
        ))}
      </div>
      {!shown.length && (
        <Empty icon={UtensilsCrossedIcon} title="Koi item nahi mila" sub={search || category !== 'all' ? 'Search ya heading badal kar dekhein' : 'Add item se pehla item banayein'} />
      )}

      {/* Add / Edit item */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editId ? 'Edit item' : 'Add menu item'}</DialogTitle>
            <DialogDescription>{editId ? 'Item ki maloomat badlein' : 'Naya item menu mein daalein'}</DialogDescription>
          </DialogHeader>
          <form id="menu-form" className="space-y-4" onSubmit={submit}>
            <div className="space-y-2">
              <Label>Photo</Label>
              <label className="relative flex h-36 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed bg-muted/50 hover:bg-muted">
                {form.image
                  ? <img src={form.image} alt="" className="h-full w-full object-cover" />
                  : <span className="flex flex-col items-center gap-2 text-sm text-muted-foreground"><CameraIcon className="size-6" />{uploading ? 'Upload ho rahi hai…' : 'Photo select karein'}</span>}
                <input type="file" accept="image/*" onChange={pickImage} hidden />
              </label>
              {form.image && (
                <Button type="button" variant="link" size="sm" className="h-auto p-0 text-destructive" onClick={() => setField('image', null)}>Photo hatayein</Button>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="mi-name">Item ka naam</Label>
              <Input id="mi-name" value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="e.g. Zinger Burger" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mi-cat">Heading / Category</Label>
              <Input id="mi-cat" list="mi-cats" value={form.category} onChange={(e) => setField('category', e.target.value)} placeholder="e.g. Our Burgers" />
              <datalist id="mi-cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <div className="space-y-2">
              <Label htmlFor="mi-desc">Description <span className="font-normal text-muted-foreground">(optional)</span></Label>
              <Textarea id="mi-desc" value={form.description} onChange={(e) => setField('description', e.target.value)} className="min-h-16" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="mi-price">Price (Rs)</Label>
                <Input id="mi-price" type="number" inputMode="decimal" value={form.price} onChange={(e) => setField('price', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mi-old">Purani price <span className="font-normal text-muted-foreground">(deal)</span></Label>
                <Input id="mi-old" type="number" inputMode="decimal" value={form.old_price} onChange={(e) => setField('old_price', e.target.value)} />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Checkbox id="mi-avail" checked={form.available} onCheckedChange={(v) => setField('available', v === true)} />
              <Label htmlFor="mi-avail">Available (menu par dikhe)</Label>
            </div>
            <Notice text={msg} />
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="menu-form" disabled={uploading}>{editId ? 'Update' : 'Add item'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete */}
      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Item delete karein?</DialogTitle>
            <DialogDescription>
              "{deleting?.name}" menu se hat jayega. Agar ye purane orders mein hai to delete ki jagah hide ho jayega.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete}><TrashIcon />Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
