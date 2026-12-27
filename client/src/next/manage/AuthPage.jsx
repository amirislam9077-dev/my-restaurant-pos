import { Link } from 'react-router-dom';
import { ArrowLeftIcon, CircleAlertIcon, LoaderCircleIcon, UtensilsCrossedIcon } from 'lucide-react';

import { AppearanceToggleDropdown } from '@/components/shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

// A login page in the new design, from Kasirku's layouts/auth/auth-simple-layout.tsx + pages/auth/login.tsx:
// logo, title, one line, the two fields and a full-width button, centred on the page.
// Used by the POS login (/login) and the owner reports password (/admin).
export default function AuthPage({ title, description, user, setUser, password, setPassword, error, busy, onSubmit, button, busyText, back }) {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 md:p-10">
      <div className="absolute top-4 right-4"><AppearanceToggleDropdown /></div>
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col items-center gap-4">
            <div className="flex flex-col items-center gap-2 font-medium">
              <div className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <UtensilsCrossedIcon className="size-5" />
              </div>
              <span className="text-sm text-muted-foreground">My Restaurant</span>
            </div>
            <div className="space-y-2 text-center">
              <h1 className="text-xl font-medium">{title}</h1>
              <p className="text-center text-sm text-muted-foreground">{description}</p>
            </div>
          </div>

          <form className="flex flex-col gap-6" onSubmit={onSubmit}>
            <div className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="auth-user">Email ya username</Label>
                <Input
                  id="auth-user"
                  type="text"
                  required
                  autoFocus
                  autoComplete="username"
                  placeholder="email@example.com"
                  value={user}
                  onChange={(e) => setUser(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="auth-password">Password</Label>
                <Input
                  id="auth-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {error && (
                <p className="flex items-center gap-2 text-sm text-destructive"><CircleAlertIcon className="size-4 shrink-0" />{error}</p>
              )}
              <Button type="submit" className="mt-2 w-full" disabled={busy}>
                {busy && <LoaderCircleIcon className="animate-spin" />}
                {busy ? busyText || button : button}
              </Button>
            </div>
            {back && (
              <Button asChild variant="link" className="text-muted-foreground">
                <Link to={back.to}><ArrowLeftIcon />{back.label}</Link>
              </Button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
