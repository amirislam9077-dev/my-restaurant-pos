import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ExternalLinkIcon, LogOutIcon, MoonIcon, PaletteIcon, SunIcon, UtensilsCrossedIcon } from 'lucide-react';

import { ThemeProvider } from '@/components/theme-provider';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuBadge,
  SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger, useSidebar,
} from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initials } from '@/kit/shell/nav-user';
import { Link } from '@/kit/framework';
import { cn } from '@/lib/utils';

import { setNewDesign } from './design.js';

// The new-design frame (Chronicle look) shared by the POS and the owner reports.
// Sidebar = the same pages and words as the old header / tabs / report menu; the page itself sits in .legacy-zone
// until it is moved (MIGRATION_PLAN.md part 1).

// Dark / Light: remembered per computer. Pages not moved yet keep their light look inside the dark frame.
const DARK_KEY = 'uiDark';
function useDark() {
  const [dark, setDark] = useState(() => { try { return localStorage.getItem(DARK_KEY) === '1'; } catch { return false; } });
  useEffect(() => { try { localStorage.setItem(DARK_KEY, dark ? '1' : '0'); } catch { /* storage blocked */ } }, [dark]);
  return [dark, setDark];
}

const isOn = (pathname, item) => (item.end ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + '/'));

function NavItem({ item, pathname }) {
  const { setOpenMobile } = useSidebar();
  const Icon = item.icon;
  const close = () => setOpenMobile(false);
  const link = item.external
    ? <a href={item.href} target="_blank" rel="noreferrer" onClick={close} />
    : <Link href={item.href + (item.query || '')} onClick={close} />;
  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={!item.external && isOn(pathname, item)} tooltip={item.title} render={link}>
        {Icon && <Icon />}
        <span className="truncate">{item.title}</span>
        {item.external && <ExternalLinkIcon className="ms-auto size-3.5 opacity-50" />}
      </SidebarMenuButton>
      {/* order count; red when a new (pending) order is waiting, as the old tabs did */}
      {item.badge > 0 && (
        <SidebarMenuBadge className={cn(item.badgeNew ? 'bg-destructive text-white peer-data-active/menu-button:text-white' : 'bg-sidebar-accent')}>
          {item.badge}
        </SidebarMenuBadge>
      )}
    </SidebarMenuItem>
  );
}

function UserMenu({ user, onLogout, dark, setDark }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="rounded-full" aria-label="Account menu" title={user} />}>
        <Avatar className="size-7"><AvatarFallback>{initials(user || 'Admin')}</AvatarFallback></Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate">👤 {user || 'Admin'}</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => setDark((d) => !d)}>{dark ? <SunIcon /> : <MoonIcon />}{dark ? 'Light mode' : 'Dark mode'}</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setNewDesign(false)}><PaletteIcon />Old design</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onLogout}><LogOutIcon />Logout</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * groups:  [{ label, items: [{ title, href, icon, end?, query?, badge?, badgeNew?, external? }] }]
 * title:   page name in the header · header: extra header content (buttons) · footer: sidebar bottom links
 * top:     a new-design bar above the page (the reports' date filter)
 */
export default function Frame({ sub, groups, footer = [], title, header, top, user, onLogout, zoneClass = 'nx-page', children }) {
  const { pathname } = useLocation();
  const [dark, setDark] = useDark();
  return (
    <ThemeProvider forcedTheme={dark ? 'dark' : 'light'}>
      <TooltipProvider>
        <SidebarProvider className="nx-shell">
          <Sidebar variant="inset" collapsible="icon">
            <SidebarHeader>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton size="lg" tooltip="My Restaurant" render={<Link href="/" />}>
                    <span className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                      <UtensilsCrossedIcon className="size-4" />
                    </span>
                    <span className="grid flex-1 text-start text-sm leading-tight">
                      <span className="truncate font-semibold">My Restaurant</span>
                      <span className="truncate text-xs text-muted-foreground">{sub}</span>
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
              {groups.map((g) => (
                <SidebarGroup key={g.label}>
                  <SidebarGroupLabel>{g.label}</SidebarGroupLabel>
                  <SidebarMenu className="gap-0.5">
                    {g.items.map((item) => <NavItem key={item.href + item.title} item={item} pathname={pathname} />)}
                  </SidebarMenu>
                </SidebarGroup>
              ))}
            </SidebarContent>
            {footer.length > 0 && (
              <SidebarFooter>
                <SidebarMenu>{footer.map((item) => <NavItem key={item.href + item.title} item={item} pathname={pathname} />)}</SidebarMenu>
              </SidebarFooter>
            )}
            <SidebarRail />
          </Sidebar>
          <SidebarInset className="min-w-0">
            <header className="nx-header no-print sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:rounded-t-xl">
              <SidebarTrigger className="-ms-1" />
              <Separator orientation="vertical" className="me-1 data-vertical:h-4 data-vertical:self-center" />
              {title && <h1 className="truncate text-sm font-semibold">{title}</h1>}
              <div className="ms-auto flex min-w-0 items-center gap-1">
                {header}
                <Button variant="ghost" size="icon" onClick={() => setDark((d) => !d)} aria-label={dark ? 'Light mode' : 'Dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
                  {dark ? <SunIcon /> : <MoonIcon />}
                </Button>
                <UserMenu user={user} onLogout={onLogout} dark={dark} setDark={setDark} />
              </div>
            </header>
            {top}
            <div className={`legacy-zone ${zoneClass}`}>{children}</div>
          </SidebarInset>
        </SidebarProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}
