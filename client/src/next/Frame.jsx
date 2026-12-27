import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AppLogo, AppSidebarHeader, NavMain, NavUser } from '@/components/shell';
import { Link } from 'react-router-dom';
import { CircleAlertIcon } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

import { setNewDesign } from './design.js';

// The new-design frame shared by the POS and the owner reports, put together the way Kasirku's
// layouts/app/app-sidebar-layout.tsx does it (AppShell → AppSidebar + AppContent → AppSidebarHeader + page).
// The sidebar has the same pages and words as the old header / tabs / report menu; a page that is not moved yet
// sits in .legacy-zone with its old look.

// Kasirku keeps the sidebar open / closed in the "sidebar_state" cookie (components/ui/sidebar.tsx writes it)
const sidebarOpen = () => !/(?:^|;\s*)sidebar_state=false/.test(document.cookie);

/**
 * groups:  [{ label, items: [{ title, href, icon, end?, query?, badge?, badgeNew?, external? }] }]
 * footer:  links at the bottom of the sidebar (above the user)
 * crumbs:  [{ title, href? }] in the header · actions: header buttons · top: a bar above the page
 * legacy:  true = the page is not moved yet: it sits in .legacy-zone (zoneClass) with its old look
 * error:   a load error shown above the page
 */
export default function Frame({ sub, groups, footer = [], crumbs = [], actions, top, user, onLogout, zoneClass = 'nx-page', legacy = true, error, children }) {
  return (
    <TooltipProvider delayDuration={0}>
      <SidebarProvider defaultOpen={sidebarOpen()} className="nx-shell">
        <Sidebar collapsible="icon" variant="inset">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" asChild>
                  <Link to="/"><AppLogo sub={sub} /></Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent className="gap-4">
            {groups.map((g) => <NavMain key={g.label} label={g.label} items={g.items} />)}
          </SidebarContent>
          <SidebarFooter>
            {footer.length > 0 && <NavMain items={footer} />}
            <NavUser name={user || 'Admin'} onLogout={onLogout} onOldDesign={() => setNewDesign(false)} />
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="min-w-0 overflow-x-hidden">
          <AppSidebarHeader breadcrumbs={crumbs} actions={actions} />
          {top}
          {error && (
            <Alert variant="destructive" className="no-print mx-4 mt-4 w-auto md:mx-6">
              <CircleAlertIcon />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {legacy
            ? <div className={`legacy-zone ${zoneClass}`}>{children}</div>
            : <div className="nx-page-new flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">{children}</div>}
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
