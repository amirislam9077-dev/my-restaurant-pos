/*
 * Kasirku's admin frame pieces (github.com/rezadrian01/kasirku @48e3035, MIT), adapted for this app:
 *   nav-main.tsx, nav-user.tsx, user-info.tsx, user-menu-content.tsx, breadcrumbs.tsx, app-sidebar-header.tsx,
 *   appearance-dropdown.tsx, app-logo.tsx
 * Changes: Inertia's Link / usePage / router → react-router; menu groups with labels, order-count badges and
 * new-tab links; the user menu has Logout and "Old design" instead of Kasirku's Settings / route('logout');
 * the logo says "My Restaurant". Class names and look are Kasirku's.
 */
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarTrigger, useSidebar,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { useAppearance } from '@/hooks/use-appearance';
import { useInitials } from '@/hooks/use-initials';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { ChevronsUpDown, ExternalLink, LogOut, Monitor, Moon, Palette, Sun, UtensilsCrossed, type LucideIcon } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

export interface NavItem {
    title: string;
    href: string;
    icon?: LucideIcon | null;
    /** active only on this exact path (default: also on sub-paths) */
    end?: boolean;
    /** added to the link, e.g. ?from=…&to=… on the reports */
    query?: string;
    /** order count; badgeNew = a new (pending) order is waiting */
    badge?: number;
    badgeNew?: boolean;
    /** a line under the item with its own count, e.g. Takeaway → 'Serve baaki 2' (hidden when 0) */
    sub?: { title: string; href: string; count: number };
    /** opens in a new tab */
    external?: boolean;
}

const isOn = (pathname: string, item: NavItem) =>
    item.end ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + '/');

// ---------- app-logo.tsx ----------
export function AppLogo({ sub }: { sub?: string }) {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                <UtensilsCrossed className="size-5 text-white dark:text-black" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-semibold">My Restaurant</span>
                {sub && <span className="truncate text-xs leading-tight text-muted-foreground">{sub}</span>}
            </div>
        </>
    );
}

// ---------- nav-main.tsx ----------
export function NavMain({ label, items = [] }: { label?: string; items: NavItem[] }) {
    const { pathname } = useLocation();
    const { setOpenMobile } = useSidebar();
    const close = () => setOpenMobile(false);
    return (
        <SidebarGroup className="px-2 py-0">
            {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild isActive={!item.external && isOn(pathname, item)} tooltip={{ children: item.title }}>
                            {item.external ? (
                                <a href={item.href} target="_blank" rel="noreferrer" onClick={close}>
                                    {item.icon && <item.icon />}
                                    <span>{item.title}</span>
                                    <ExternalLink className="ml-auto size-3.5 opacity-50" />
                                </a>
                            ) : (
                                <Link to={item.href + (item.query || '')} onClick={close}>
                                    {item.icon && <item.icon />}
                                    <span>{item.title}</span>
                                </Link>
                            )}
                        </SidebarMenuButton>
                        {!!item.badge && (
                            <SidebarMenuBadge className={cn('rounded-full', item.badgeNew ? 'bg-status-critical text-white peer-hover/menu-button:text-white peer-data-[active=true]/menu-button:text-white' : 'bg-sidebar-accent')}>
                                {item.badge}
                            </SidebarMenuBadge>
                        )}
                        {!!item.sub?.count && (
                            <SidebarMenuSub>
                                <SidebarMenuSubItem>
                                    <SidebarMenuSubButton asChild size="sm">
                                        <Link to={item.sub.href}>
                                            <span className="size-2 shrink-0 rounded-full bg-status-warning" />
                                            <span>{item.sub.title}</span>
                                            <span className="ml-auto rounded-full bg-status-warning px-1.5 text-[11px] font-medium text-black tabular-nums">{item.sub.count}</span>
                                        </Link>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                            </SidebarMenuSub>
                        )}
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}

// ---------- user-info.tsx ----------
export function UserInfo({ name, sub }: { name: string; sub?: string }) {
    const getInitials = useInitials();
    return (
        <>
            <Avatar className="h-8 w-8 overflow-hidden rounded-full">
                <AvatarFallback className="rounded-lg bg-neutral-200 text-black dark:bg-neutral-700 dark:text-white">{getInitials(name)}</AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{name}</span>
                {sub && <span className="truncate text-xs text-muted-foreground">{sub}</span>}
            </div>
        </>
    );
}

// ---------- nav-user.tsx + user-menu-content.tsx ----------
export function NavUser({ name, onLogout, onOldDesign }: { name: string; onLogout: () => void; onOldDesign: () => void }) {
    const { state } = useSidebar();
    const isMobile = useIsMobile();
    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton size="lg" className="group text-sidebar-accent-foreground data-[state=open]:bg-sidebar-accent">
                            <UserInfo name={name} />
                            <ChevronsUpDown className="ml-auto size-4" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                        align="end"
                        side={isMobile ? 'bottom' : state === 'collapsed' ? 'left' : 'bottom'}
                    >
                        <DropdownMenuLabel className="p-0 font-normal">
                            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                <UserInfo name={name} sub="Admin" />
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuItem onClick={onOldDesign}>
                                <Palette className="mr-2" />
                                Old design
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={onLogout}>
                            <LogOut className="mr-2" />
                            Logout
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}

// ---------- appearance-dropdown.tsx ----------
export function AppearanceToggleDropdown() {
    const { appearance, updateAppearance } = useAppearance();
    const icon = appearance === 'dark' ? <Moon className="h-5 w-5" /> : appearance === 'light' ? <Sun className="h-5 w-5" /> : <Monitor className="h-5 w-5" />;
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-md">
                    {icon}
                    <span className="sr-only">Toggle theme</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => updateAppearance('light')}>
                    <span className="flex items-center gap-2"><Sun className="h-5 w-5" />Light</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateAppearance('dark')}>
                    <span className="flex items-center gap-2"><Moon className="h-5 w-5" />Dark</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateAppearance('system')}>
                    <span className="flex items-center gap-2"><Monitor className="h-5 w-5" />System</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

// ---------- breadcrumbs.tsx ----------
export interface Crumb {
    title: string;
    href?: string;
}
export function Breadcrumbs({ breadcrumbs }: { breadcrumbs: Crumb[] }) {
    if (!breadcrumbs.length) return null;
    return (
        <Breadcrumb>
            <BreadcrumbList>
                {breadcrumbs.map((item, index) => {
                    const isLast = index === breadcrumbs.length - 1;
                    return (
                        <Fragment key={index}>
                            <BreadcrumbItem>
                                {isLast || !item.href ? (
                                    <BreadcrumbPage>{item.title}</BreadcrumbPage>
                                ) : (
                                    <BreadcrumbLink asChild>
                                        <Link to={item.href}>{item.title}</Link>
                                    </BreadcrumbLink>
                                )}
                            </BreadcrumbItem>
                            {!isLast && <BreadcrumbSeparator />}
                        </Fragment>
                    );
                })}
            </BreadcrumbList>
        </Breadcrumb>
    );
}

// ---------- app-sidebar-header.tsx (+ buttons on the right) ----------
export function AppSidebarHeader({ breadcrumbs = [], actions }: { breadcrumbs?: Crumb[]; actions?: ReactNode }) {
    return (
        <header className="nx-header no-print flex h-16 shrink-0 items-center gap-2 border-b border-sidebar-border/50 px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4">
            <div className="flex min-w-0 items-center gap-2">
                <SidebarTrigger className="-ml-1" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>
            <div className="ml-auto flex items-center gap-1">
                {actions}
                <AppearanceToggleDropdown />
            </div>
        </header>
    );
}
