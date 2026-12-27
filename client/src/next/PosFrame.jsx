import { useLocation } from 'react-router-dom';
import {
  BarChart3Icon, ClipboardListIcon, GlobeIcon, PhoneIcon, QrCodeIcon, ReceiptTextIcon, ShoppingBagIcon, UserCogIcon,
  UsersIcon, UtensilsIcon, WalletIcon, WifiIcon,
} from 'lucide-react';

import { Button } from '@/components/ui/button';

import Frame from './Frame.jsx';

// The POS (counter) in the new design: the old order tabs + the old header's Manage menu, as one sidebar.
// counts: { dine_in: { n, fresh, serve }, … } from AdminLayout (the same numbers the old tabs showed).
const ORDERS = [
  ['/', 'Dine-In', 'dine_in', UtensilsIcon],
  ['/takeaway', 'Takeaway', 'takeaway', ShoppingBagIcon],
  ['/phone', 'Phone', 'phone', PhoneIcon],
  ['/online-orders', 'Online', 'online', WifiIcon],
];
const MANAGE = [
  ['/menu', 'Menu', ClipboardListIcon],
  ['/waiters', 'Waiters', UsersIcon],
  ['/qr', 'QR Codes', QrCodeIcon],
  ['/history', 'Today', ReceiptTextIcon],
  ['/account', 'Account', UserCogIcon],
];

function titleOf(pathname) {
  const o = ORDERS.find(([to]) => to === pathname);
  if (o) return o[1];
  const m = MANAGE.find(([to]) => to === pathname);
  if (m) return m[1];
  if (pathname.startsWith('/bill/')) return 'Bill';
  return '';
}

// legacy: the page is not moved yet (old look, inside the old .container)
export default function PosFrame({ counts, onTodaySale, user, onLogout, error, legacy, children }) {
  const { pathname } = useLocation();
  const groups = [
    {
      label: 'Orders',
      items: ORDERS.map(([href, title, type, icon]) => ({
        href, title, icon, end: true, badge: counts[type]?.n || 0, badgeNew: !!counts[type]?.fresh,
        // paid counter takeaways whose food is not handed over yet
        sub: counts[type]?.serve ? { title: 'Serve baaki', href: `${href}#serve`, count: counts[type].serve } : undefined,
      })),
    },
    { label: 'Manage', items: MANAGE.map(([href, title, icon]) => ({ href, title, icon, end: true })) },
  ];
  const footer = [
    { href: '/admin', title: 'Reports', icon: BarChart3Icon },
    { href: '/online', title: 'Website', icon: GlobeIcon, external: true },
  ];
  return (
    <Frame
      sub="Orders · POS"
      groups={groups}
      footer={footer}
      crumbs={[{ title: 'Orders · POS', href: '/' }, ...(titleOf(pathname) ? [{ title: titleOf(pathname) }] : [])]}
      user={user}
      onLogout={onLogout}
      error={error}
      legacy={legacy}
      actions={<Button variant="outline" size="sm" onClick={onTodaySale}><WalletIcon />Today Sale</Button>}
    >
      {legacy ? <main className="container">{children}</main> : children}
    </Frame>
  );
}
