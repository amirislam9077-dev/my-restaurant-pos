# My Restaurant — move to the Kasirku design

Status: **approved by the owner** (27-Dec-2026). Parts 1b, 2, 3, 4, 5 and 6 done; waiting for the owner's final OK to merge into `main` (Render).

The owner chose (27-Dec-2026) to copy a **ready-made restaurant UI** — the way Amna Collection was made from the
Khurram Studio app — instead of the Chronicle admin template started in part 1.

## 1. The UI that is copied

| Item | Value |
|---|---|
| Template | **Kasirku** — POS for restaurants and cafes |
| Repository | https://github.com/rezadrian01/kasirku |
| Commit used | `48e3035536383ec6ba0219a42a8204c817af7fa5` (14-Dec-2026) |
| Reference copy | `D:\apptec\2026\shop\kasirku-template` (outside this repo, never bundled) |
| Licence | **MIT**, copyright (c) 2025 Ahmad Reza Adrian — copy allowed, notice kept in `THIRD_PARTY_LICENSES/kasirku-LICENSE` |
| Built with | Laravel 12 + Inertia, React 19, TypeScript, Tailwind v4, shadcn/ui (Radix), Recharts, lucide icons, Instrument Sans font |
| Look | neutral black / white (dark and light), cards with food photos, green prices, inset sidebar with icons |

**Taken from Kasirku:** its `components/ui/*` (shadcn on Radix), the admin frame (`app-sidebar`, `app-sidebar-header`,
`breadcrumbs`, `nav-main`, `nav-user`, `user-menu-content`, `appearance-*`), its theme CSS (`resources/css/app.css`),
and its screens as the model for ours (customer menu, checkout, order status, admin dashboard, orders, products,
categories, login, settings).

**Not taken:** Laravel, Inertia, PHP, Midtrans payments, its database and sample data, its Indonesian words.
Inertia pieces are replaced like this: `Link` / `router` / `usePage` → react-router `Link` / `useNavigate` and our own
`api.js`; `useForm` → plain React state (our forms keep their own rules).

## 2. What stays exactly as today

Vite, React (moved from 18 to 19 in part 1b, because Kasirku's components pass `ref` as a normal prop, which only React 19 supports), react-router 6, `client/src/api.js`, `orderTypes.js`, every API call, every calculation (totals, change,
reports), the 5-second POS reload, kitchen ticket and bill printing (paper layout), `server/` and the TiDB database.
Words stay ours (Dine-In, Takeaway, KOT, Close Table, Today Sale, Wapas dein …). React stays 18 (Kasirku's Radix
components work with 18).

## 3. Safety (same as part 1)

Work stays on branch `ui-chronicle-migration` (name kept from part 1); Render deploys `main` only, so nothing goes
live before the owner's OK. (Until part 6) the **"New design" switch** stayed (on by default, "Old design" in the user menu); the old
`index.css` stays in `.legacy-zone` for pages not moved yet. Part 1's switch, legacy zone and both frames are **kept and
re-skinned** with Kasirku's components; the Chronicle files were removed in part 1b.

## 4. Every screen and its Kasirku model

| Our screen | File(s) | Kasirku model |
|---|---|---|
| POS frame (sidebar: Dine-In / Takeaway / Phone / Online with counts, Manage, Reports) | `AdminLayout.jsx`, `next/PosFrame.jsx` | `app-sidebar` + `app-sidebar-header` + `nav-user` (admin layout) |
| Dine-In tables + table orders | `DineIn.jsx`, `OrderCard.jsx` | admin **orders** page (order cards, status badges, actions) |
| Take an order (Takeaway / Phone / table) | `CounterOrders.jsx`, `OrderComposer.jsx`, `MenuPicker.jsx` | customer **menu** page (photo cards, search, category select, cart sheet) + **checkout** (summary + customer info) |
| Payment (cash, change) | `PaymentModal.jsx` | `dialog` + checkout summary style |
| Online orders | `OnlineOrders.jsx`, `NotifyStatus.jsx` | admin **orders** page |
| Today Sale | `TodaySale.jsx` | admin **dashboard** cards + `table` |
| Menu manager (items, photo, price, available) | `MenuManager.jsx` | admin **products** page (photo cards, Add / Edit / Delete dialogs) + **categories** page |
| Waiters, QR Codes, Today, Account | `Waiters.jsx`, `QrCodes.jsx`, `History.jsx`, `Account.jsx` | categories page (simple list + dialog), settings **profile / password** pages |
| Login, Reports password | `Login.jsx`, `ReportsGate.jsx` | **auth login** page (`auth-simple-layout`) |
| Reports frame + 7 reports (Dashboard, Orders, Scale, Sales, Waiters, Expenses, Profit & Loss) | `ReportsLayout.jsx`, `pages/reports/*`, `TrendCharts.jsx`, `BarChart.jsx` | admin **dashboard** (stat cards, `revenue-trend-chart`, `orders-by-status-chart`, `top-products-chart` with Recharts) + `table` |
| Customer website `/online` | `OnlineOrder.jsx` | customer **menu** + **checkout** + **order status** pages |
| Table QR page `/table/:id` | `TablePage.jsx` | customer menu + checkout (table number already filled) |
| Bill / KOT print | `BillPage.jsx` | **not changed** (paper) |

## 5. Parts (each: build → screenshots → commit → owner looks on the computer → OK → next)

| Part | What |
|---|---|
| **1b. Kasirku foundation + frames** | Kasirku theme + Instrument Sans, its `components/ui`, POS and Reports frames re-made from Kasirku's sidebar layout (replacing part 1's Chronicle frame), Dark / Light / System like Kasirku |
| **2. Taking orders (POS)** | menu cards with photos, cart, checkout panel, payment dialog, Dine-In tables, order cards, Takeaway / Phone / Online, Today Sale. **Done:** new screens in `client/src/next/pos/`; their logic stays in the old files as shared hooks (`useOrderComposer`, `useMenuPicker`, `usePayment`, `useDineIn`, `useOnlineOrders`, `useTodaySale`), so both designs save the same data |
| **3. Menu manager + Manage pages + login** | products-style menu with photos, categories, waiters, QR, Today, account, login / reports password. **Done:** `client/src/next/manage/`; logic shared through `useMenuManager`, `useWaiters`, `useHistory`, `useAccount`, `useLogin` |
| **4. Reports** | dashboard cards and Recharts charts, all 7 report pages, expenses form, print kept. **Done:** `client/src/next/reports/` (Kasirku cards, tables, Recharts bar charts in `ui.jsx`); numbers come from the same report data, with shared hooks `useOrdersReport`, `useExpenses`, `useScaleReport`, `useWaiterReport` and `salesBreakdown` in the old files |
| **5. Customer pages** | `/online` website and `/table/:id` in Kasirku's customer menu / checkout / order status look, phone first. **Done:** `client/src/next/customer/` (sticky header with cart button, picture menu, checkout card, phone cart bar, Thank You card); logic shared through `useTablePage` and `useOnlineOrder` |
| **6. Clean up** | new design default, switch + old pages + old CSS removed, licence notice, build check, merge to `main` (Render) after the owner's final OK. **Done (merge pending):** the Kasirku design is the only design. Removed: the switch (`next/design.js`, `next/boot.js`, "Old design" menu item), `client/src/pages/`, the old `client/src/components/`, `index.css`, `legacy-zone.css` and `scripts/scope-css.js`. Shared logic now lives in `client/src/hooks/` and `client/src/lib/reports.js`; the layouts in `client/src/next/layouts/`; the bill / KOT page in `client/src/next/pos/BillPage.jsx` + `bill.css` (same paper layout). Licence: `THIRD_PARTY_LICENSES/` (README + kasirku-LICENSE) |

**Checks after every part:** build passes; every touched page opens with real data; placing an order, reorder, close
table, payment and change, print KOT / bill, menu add / edit / photo, expense add store exactly the same data as before
(a test order is made and then deleted); report totals match the old page for the same dates; Dark and Light; counter
screen, tablet and phone widths; screenshots.

## 6. Risks to know

| Risk | What is done about it |
|---|---|
| Kasirku has **no counter POS screen** (it is customer self-order + admin) | Our POS screens are built from Kasirku's menu / cart / checkout / orders parts so they match its look |
| Local testing uses the **live TiDB database** | Look, don't save; a test order is deleted straight after |
| Kasirku's theme is black / white; the restaurant's red brand goes away | Owner chose a ready-made UI; the logo and name stay "My Restaurant". A red accent can be set in one CSS variable if wanted |
| React 18 → 19 (needed by Kasirku's components) | No old page uses an API React 19 removed; `qrcode.react` moved to 4.2 for React 19; old design checked in screenshots |
