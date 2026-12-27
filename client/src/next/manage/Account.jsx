import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

import { useAccount } from '../../pages/admin/Account';
import { PageHeading } from '../pos/parts.jsx';
import { Notice } from './MenuManager.jsx';

// Login email + password in the new design, from Kasirku's settings/profile + settings/password pages.
// Same saving as pages/admin/Account.jsx (useAccount).
export default function Account() {
  const a = useAccount();

  return (
    <>
      <PageHeading title="Account" sub="POS login aur Reports ke liye email aur password" />

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>
            Is email (ya username <b className="text-foreground">{a.me?.username || '…'}</b>) aur password se login karein. Reports har dafa yahi password maangti hain.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={a.save}>
            <div className="grid gap-2">
              <Label htmlFor="acc-email">Email</Label>
              <Input id="acc-email" type="email" placeholder="you@example.com" value={a.email} onChange={(e) => a.setEmail(e.target.value)} />
            </div>

            <Separator />

            <div className="grid gap-2">
              <Label htmlFor="acc-new">Naya password <span className="font-normal text-muted-foreground">(khaali = purana hi rahe)</span></Label>
              <Input id="acc-new" type="password" autoComplete="new-password" value={a.newPassword} onChange={(e) => a.setNewPassword(e.target.value)} />
            </div>
            {a.newPassword && (
              <div className="grid gap-2">
                <Label htmlFor="acc-confirm">Naya password dobara</Label>
                <Input id="acc-confirm" type="password" autoComplete="new-password" value={a.confirm} onChange={(e) => a.setConfirm(e.target.value)} />
              </div>
            )}

            <Separator />

            <div className="grid gap-2">
              <Label htmlFor="acc-current">Maujooda password <span className="font-normal text-muted-foreground">(save ke liye zaroori)</span></Label>
              <Input
                id="acc-current"
                type="password"
                autoComplete="current-password"
                required
                value={a.currentPassword}
                onChange={(e) => a.setCurrentPassword(e.target.value)}
              />
            </div>

            <Notice text={a.error} />
            <Notice text={a.msg} />
            <Button type="submit">Save</Button>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
