# My Restaurant — move to the Chronicle design

Status: **plan approved by the owner (27-Dec-2026)** — Part 1 done on branch `ui-chronicle-migration`, waiting for the owner's look.

Decided with the owner (27-Dec-2026): customer pages (`/online`, `/table/:id`) **are moved too**; colour = Chronicle's
slate + cobalt blue; the new design is **on by default** ("Old design" in the user menu switches back).
Done the same way as Al Hasan Textiles (`D:\apptec\2026\Loom\al-hasan textiles\MIGRATION_PLAN.md`): in parts,
behind a **"New design" switch**, and nothing goes to the live site (Render) before the owner says OK.

Chronicle reference copy: `D:\apptec\2026\Loom\chronicle-template` at the pinned commit
`89c1565641cf0ee75d3ce57592dc863b7bfb541f` (already cloned for Al Hasan, outside this repo).
Al Hasan already has Chronicle's files ported to **Vite + React 18 + react-router 6** (`src/chronicle/`), so they are
copied from there instead of being adapted a second time.

## 1. What the app is today

| Item | Today |
|---|---|
| Build | Vite 5, React 18.3, react-router-dom 6, plain JavaScript (.jsx), Express API (`server/`), MySQL (TiDB), Render |
| Styling | one hand-written `client/src/index.css` (1,114 lines), no Tailwind, emoji icons, red "CFC" colours |
| Size | 37 files, ~4,500 lines; 21 routes |
| Users | **cashier / admin** on the counter computer (POS), **owner** on the reports, **waiters** on phones, **customers** on the website and the table QR page |
| Live data | the POS reloads tables + orders every 5 seconds; printing of kitchen tickets and bills from the browser |

## 2. Path

**Path A** (brief 2.3): keep Vite, React 18, react-router 6, the API and every data call (`client/src/api.js`).
Add Tailwind v4 + TypeScript alongside the JavaScript, the `@/` alias, and Chronicle's files in `client/src/chronicle/`.
No Next.js, no new data library, `server/` not touched.

## 3. How the switch keeps the running restaurant safe

1. **Switch** in the user menu: "New design" / "Old design", saved per computer (same as Al Hasan). Off = the app exactly as now.
2. Chronicle's CSS is loaded only when the switch is on; the old `index.css` is kept inside a `.legacy-zone` box so a page
   not moved yet still looks right inside the new frame.
3. Each moved page keeps its old version until the last part; anything wrong on the counter → switch off, old page back at once.
4. Work is done on a branch `ui-chronicle-migration`. **Render deploys `main` by itself**, so nothing reaches the live
   site until a part is approved and merged.

## 4. Every screen and the Chronicle parts it will use

### POS (the counter) — `/`, admin login needed

| Route | File(s) | What it does | Chronicle parts |
|---|---|---|---|
| frame | `pages/admin/AdminLayout.jsx` | header (Manage menu, Reports, user, Logout), order tabs with counts, Today Sale button, payment box, 5-second reload | `kit/shell/app-shell`, `app-sidebar`, `nav-main` (Dine-In / Takeaway / Phone / Online with count badges; Manage group: Menu, Waiters, QR Codes, Today, Account), `nav-user` (Logout, New design switch, Dark / Light), `top-nav`, `breadcrumbs`, `mode-toggle`, `components/ui/badge` |
| `/` | `pages/admin/DineIn.jsx` | table grid, open table's menu, orders grouped by table, Bill, Close Table | `components/ui/card` (table tiles), `kit/ui-patterns/status-badge`, `button`, `kit/widgets/widget` for each table group |
| `/takeaway`, `/phone` | `pages/admin/CounterOrders.jsx`, `components/OrderComposer.jsx`, `components/MenuPicker.jsx` | take an order: waiter, customer name / phone / email, menu tiles with qty, cart, Add Order, Add & Print, Receive Payment, print box | `input`, `input-group` (search), `native-select` (waiter), `field`, `toggle-group` (category chips), `card` (menu tiles), `button`, `sheet` (cart on phones), `dialog` (payment), `toast` |
| `/online-orders` | `pages/admin/OnlineOrders.jsx`, `components/OrderCard.jsx`, `components/NotifyStatus.jsx` | website orders: accept / served / paid, WhatsApp / email status | `kit/data-table/data-table` or card list, `status-badge`, `dropdown-menu` (actions), `badge` |
| payment | `components/PaymentModal.jsx` | cash received, quick cash buttons, change, print bill | `dialog`, `field`, `input`, `toggle-group` (quick cash), numbers in JetBrains Mono |
| Today Sale | `components/TodaySale.jsx` | today's paid sales by order type + every order | `sheet` (full-height side panel), `kit/ui-patterns/stat-card`, `table` |

### Manage pages (POS header → Manage)

| Route | File | What it does | Chronicle parts |
|---|---|---|---|
| `/menu` | `pages/admin/MenuManager.jsx` | menu list, add / edit item: name, category, price, old price, sold by, photo (shrunk before upload), description, available | Users-page list pattern: `kit/data-table/*`, `faceted-filter` (category, available), `page-header`; form in a `sheet` with `field`, `input`, `textarea`, `native-select`, `switch`, file input; `alert-dialog` before delete |
| `/waiters` | `pages/admin/Waiters.jsx` | waiter list, add, active on / off | `data-table`, `switch`, `dialog` (add) |
| `/qr` | `pages/admin/QrCodes.jsx` | QR code per table (prints) | `card` grid, `button`; print layout kept |
| `/history` | `pages/admin/History.jsx` | today's closed orders + summary | `stat-card`, `data-table` |
| `/account` | `pages/admin/Account.jsx` | change login email + password | settings layout: `kit/settings/section`, `field`, `input`, `kit/ui-patterns/save-bar` |
| `/login` | `pages/admin/Login.jsx` | POS login | `card` + `field` + `input` + `button` (Chronicle sign-in page look), same API call |

### Owner reports — `/admin`, password asked every time

| Route | File | What it does | Chronicle parts |
|---|---|---|---|
| gate | `pages/reports/ReportsGate.jsx` | email + password before the reports | same as Login |
| frame | `pages/reports/ReportsLayout.jsx` | left menu (collapsible), date presets (Today … Last month), From – To, Print, empty-period hint | `app-shell` with the reports menu, `kit/ui-patterns/segmented` (presets), `kit/ui-patterns/date-range`, `empty` |
| `/admin` | `pages/reports/Dashboard.jsx` | summary tiles + 3 tables | `features/overview` layout: `stat-card`, `widget`, `table` |
| `/admin/orders` | `pages/reports/OrdersReport.jsx` | per order type: KPIs, daily chart, top items, every paid order | `stat-card`, `kit/charts/trend-bars`, `data-table` + `pagination` + CSV (`kit/data/csv`) |
| `/admin/scale` | `pages/reports/Scale.jsx`, `ScaleReport.jsx`, `components/TrendCharts.jsx`, `components/BarChart.jsx` | daily, monthly, peak hours, peak days, item-wise | `components/ui/chart` + `kit/charts/trend-bars`, `hour-bars`, `pill-bars`, `punch-card` (hour × weekday); the hand-made SVG `BarChart` is replaced |
| `/admin/sales` | `pages/reports/SalesReport.jsx` | sales by type / payment / day | `stat-card`, `widget`, `table` |
| `/admin/waiters` | `pages/reports/WaiterReport.jsx` | work per waiter | `table`, `kit/charts/pill-bars` |
| `/admin/expenses` | `pages/reports/Expenses.jsx` | add expense (date, head, amount) + list | `dialog` or inline form with `field` / `input` / date `popover` + `calendar`; `data-table` |
| `/admin/profit` | `pages/reports/ProfitLoss.jsx` | sales − expenses statement | `widget`, `table`, numbers right-aligned in JetBrains Mono |

### Not changed

| Route | File | Why |
|---|---|---|
| `/bill/:kind/:id` | `pages/admin/BillPage.jsx` | kitchen ticket and customer bill are **paper prints** (thermal printer width) |
| `server/` | everything | brief rule 7 |

## 5. Parts (each: build → check → commit → owner looks on the computer → OK → merge → Render)

| Part | What |
|---|---|
| **1. Foundation + both frames** | Tailwind v4, TypeScript, `@/` alias, Chronicle theme (slate + cobalt) + Hanken Grotesk / JetBrains Mono, the switch, Dark / Light; the new POS frame (sidebar with order counts, Manage group, Today Sale, user menu) and the new Reports frame (menu, presets, date range, Print). Old pages shown inside the new frames. |
| **2. Owner reports** | all 7 report pages + gate: stat cards, widgets, tables, Chronicle charts instead of the hand-made SVG chart, CSV on long tables, Expenses form |
| **3. Taking orders (POS)** | Dine-In table grid, order composer + menu tiles + cart, payment dialog, Today Sale panel, Takeaway / Phone / Online orders, order cards. Tested on the counter screen **and** a phone (waiters) |
| **4. Manage pages + login** | Menu manager (list + side-panel form + photo upload), Waiters, QR Codes, Today, Account, Login |
| **5. Customer pages** | `/online` website (`OnlineOrder.jsx`: menu, cart, Home Delivery / Takeaway, address, payment) and `/table/:id` QR order page (`TablePage.jsx`, `MenuPicker.jsx`) in Chronicle parts: `card` menu tiles, `sheet` cart, `field` / `input` / `textarea` / `radio-group` checkout, `toast`; phone-first. Same order data and API calls |
| **6. Clean up** | New design becomes the default, the switch and the old page versions and unused CSS are removed, licence notice (`THIRD_PARTY_LICENSES/chronicle-LICENSE`), build check |

**Checks after every part** (brief 2.9): `npm run build` passes; every touched page opens with real data; placing an
order, reorder, close table, payment and change, print KOT / bill, menu add / edit / photo, expense add store exactly the
same data as before (a test order is made and then deleted); report totals match the old page for the same dates;
5-second reload still works; Dark and Light; counter screen, tablet and phone widths; screenshots of every page touched.

## 6. Rules kept

- No field, default, calculation, validation, password check, API call or saved data format changes. `api.js`,
  `orderTypes.js` and all money / total calculations are not touched.
- The app's words stay (Dine-In, Takeaway, KOT, Close Table, Today Sale, Wapas dein …), Roman Urdu hints included.
- Print pages keep their paper layout; `no-print` behaviour kept on every new part.

## 7. Owner's answers (27-Dec-2026)

1. Customer pages: **move them too** (part 5).
2. Colour: **Chronicle slate + cobalt blue**.
3. Switch: **on by default**.

## 8. Risks to know

| Risk | What is done about it |
|---|---|
| **The POS is used live** during service | Branch + switch; nothing merged to `main` (Render) without OK; changes tried on the local computer first |
| Local testing uses the **live TiDB database** (same as Render) | Look, don't save; a test order made for checking is deleted straight after |
| Bigger page = slower on old counter PCs / waiters' phones (Tailwind, Base UI, Recharts) | Reports and charts loaded only when opened (lazy); bundle size compared before / after |
| Old CSS clashing with the new parts | `.legacy-zone` + CSS layers (Al Hasan's `scripts/scope-css.js` reused) |
| Touch use on phones | Chronicle's mobile sidebar (sheet) and cart sheet; buttons at least 40 px tall |
| Render free plan builds on every push to `main` | One merge per approved part |
