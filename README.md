# 📦 StockPulse Inventory

A real-time inventory management and immutable stock-ledger web application built with **React**, **Vite**, **Tailwind CSS**, and **Supabase (PostgreSQL)**.

> Agile Methodology course project: a four-member team, three one-week Scrum sprints.

## 📑 Table of Contents

1. [Product Overview & Vision](#1-product-overview--vision)
2. [Team Roles & 3-Week Scrum Plan](#2-team-roles--3-week-scrum-plan)
3. [Folder Structure & Repository Guide](#3-folder-structure--repository-guide)
4. [Sprint 1 Wireframes Specification](#4-sprint-1-wireframes-specification)
5. [Database ERD Specification](#5-database-erd-specification)
6. [Backend API & Supabase RPC Guide](#6-backend-api--supabase-rpc-guide)
7. [Web Application Guide (Frontend)](#7-web-application-guide-frontend)
8. [Local Setup & Environment Configuration](#8-local-setup--environment-configuration)
9. [Deployment & Demo Checklist](#9-deployment--demo-checklist)

---

## 1. Product Overview & Vision

**Problem.** Small shops track stock in spreadsheets or notebooks. Numbers get overwritten and nobody can say who changed what, or why.

**Vision.** StockPulse shows what is on the shelves right now and keeps a permanent record of every movement. Quantities are never typed in directly. They are the result of an append-only ledger.

### Features

| Area | What it does |
|------|--------------|
| Accounts | Email sign-up and sign-in. The first account becomes admin, later ones are staff. |
| Products | Admins add, edit and archive products with SKU, unit, category and reorder level. |
| Movements | Staff record stock in, stock out and adjustments. Stock can never go below zero. |
| Ledger | Every movement is stored with who, when, change and balance after. No edits, no deletes. |
| Live updates | Stock levels and the ledger refresh on every open screen via Supabase Realtime. |
| Dashboard | Totals, low-stock and out-of-stock counts, a restock list and the latest movements. |

### Users

| User | Can do |
|------|--------|
| Admin | Everything staff can, plus manage products and categories |
| Staff | View products, record movements, read the ledger |

### Success criteria
- A movement recorded in one window appears in another within about 3 seconds.
- A ledger row cannot be changed or removed by anyone, including an admin.
- For every product, `current_quantity` equals the sum of its ledger changes.

---

## 2. Team Roles & 3-Week Scrum Plan

| Member | Scrum role | Also responsible for |
|--------|-----------|----------------------|
| _Member 1_ | Product Owner | Backlog order, acceptance criteria, accepting stories |
| _Member 2_ | Scrum Master | Ceremonies, impediments, sprint reports |
| _Member 3_ | Developer | Frontend |
| _Member 4_ | Developer | Backend and deployment |

> Replace the placeholder names. Everyone reviews pull requests and presents part of the demo.

### Cadence
One-week sprints. Planning on day 1, 10-minute daily stand-up, refinement on day 3, review and retrospective on day 5.

| Sprint | Goal | Stories | Points |
|--------|------|---------|--------|
| **1** Foundations | A signed-in user sees the product catalogue; the team can ship to a live URL | US-01 to 06, 21 | 21 |
| **2** Core stock flow | Staff record stock in, out and adjustments; the ledger is permanent | US-07, 09, 10, 11, 12, 14, 15 | 24 |
| **3** Live insight & delivery | App updates live, shows what needs attention, and is demo-ready | US-08, 13, 16 to 20 | 22 |

Full details: [`docs/product-backlog.md`](docs/product-backlog.md) (21 user stories with acceptance criteria and Definition of Done) and [`docs/sprint-plan.md`](docs/sprint-plan.md) (ceremonies, risks, capacity). Reports go in [`docs/sprint-reports/`](docs/sprint-reports).

---

## 3. Folder Structure & Repository Guide

```
stockpulse-inventory/
├── docs/
│   ├── product-backlog.md
│   ├── sprint-plan.md
│   ├── wireframes.md
│   ├── erd.md
│   └── sprint-reports/        # _template.md, burndown.md, sprint-N.md
├── public/                    # favicon, SPA redirects
├── src/
│   ├── components/            # Layout, Modal, Toast, StatusBadge, ...
│   ├── context/AuthContext.jsx
│   ├── hooks/useRealtimeRefetch.js
│   ├── lib/                   # supabaseClient.js, format.js
│   ├── pages/                 # Login, Dashboard, Products, RecordMovement, Ledger
│   ├── App.jsx                # routes
│   ├── main.jsx
│   └── index.css
├── supabase/
│   ├── migrations/            # 001 schema, 002 immutability, 003 RLS, 004 RPC + realtime
│   └── seed.sql               # optional sample data
├── .env.example
├── tailwind.config.js
├── vercel.json
└── package.json
```

**Branching.** `main` is always deployable. Work happens on `feature/US-xx-short-name` branches and merges by pull request with one approval.
**Commits.** `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`.

---

## 4. Sprint 1 Wireframes Specification

Six screens, mobile-first. ASCII layouts and rules are in [`docs/wireframes.md`](docs/wireframes.md).

| # | Screen | Key elements |
|---|--------|--------------|
| W1 | Sign in / Create account | Email, password, mode toggle, inline errors |
| W2 | Dashboard | Four stat cards, "Needs restocking" list, latest movements, Live indicator |
| W3 | Products | Search, category filter, archived toggle, table with status badge and actions |
| W4 | Add / edit product | Modal (bottom sheet on mobile): SKU, unit, name, category, reorder level, opening stock |
| W5 | Record movement | Product, type, quantity, note, live "54 → 48" preview |
| W6 | Ledger | Filters, read-only table with change and balance, Load more |

Navigation: sidebar on desktop, bottom tabs on mobile. Status colours: green in stock, amber low, red out, grey archived.

---

## 5. Database ERD Specification

Mermaid diagram and design decisions: [`docs/erd.md`](docs/erd.md).

| Table | Purpose | Key columns |
|-------|---------|-------------|
| `profiles` | One per auth user | `id`, `full_name`, `role` (admin/staff) |
| `categories` | Product groups | `id`, `name` (unique) |
| `products` | Catalogue and current stock | `sku` (unique), `name`, `category_id`, `unit`, `reorder_level`, `current_quantity`, `is_active` |
| `stock_ledger` | Append-only history | `product_id`, `movement_type`, `quantity_change` (signed), `balance_after`, `note`, `created_by`, `created_at` |

**Relationships:** categories 1–N products; products 1–N stock_ledger; profiles 1–N stock_ledger.

**Immutability rules**
- Triggers raise an error on `UPDATE`, `DELETE` and `TRUNCATE` of `stock_ledger`.
- `products.current_quantity` can only change inside `record_stock_movement()`; direct edits are rejected.
- Products are archived, never deleted, so history keeps its references.
- Corrections are new `ADJUSTMENT` rows with a mandatory reason.

---

## 6. Backend API & Supabase RPC Guide

The browser talks to Supabase with the anon key. Plain reads and admin writes use the auto-generated REST API. Anything that must be atomic goes through an RPC function.

### RPC functions (`supabase/migrations/004_functions.sql`)

| Function | Purpose | Parameters | Returns |
|----------|---------|-----------|---------|
| `record_stock_movement` | Lock the product, validate, insert the ledger row and update the quantity in one transaction | `p_product_id uuid`, `p_type text` (`IN`/`OUT`/`ADJUSTMENT`), `p_quantity int`, `p_note text` | The new ledger row |
| `get_low_stock_products` | Active products at or below reorder level | none | Rows of `products` |
| `get_dashboard_summary` | Counts for the dashboard | none | JSON: `total_products`, `total_units`, `low_stock_count`, `out_of_stock`, `movements_today` |

```js
const { data, error } = await supabase.rpc('record_stock_movement', {
  p_product_id: id,
  p_type: 'OUT',
  p_quantity: 6,
  p_note: 'Order #1042',
});
```

**Rules inside `record_stock_movement`**
- Must be signed in; `created_by` is `auth.uid()`, never sent by the client.
- IN and OUT take a positive quantity. ADJUSTMENT takes a signed, non-zero quantity and requires a note.
- OUT is rejected if it would make stock negative ("Not enough stock: 5 in stock, 6 requested").
- Archived products are rejected.

### Access matrix (Row Level Security on every table)

| Table | Read | Insert | Update | Delete |
|-------|------|--------|--------|--------|
| `products` | Signed-in | Admin | Admin (not quantity) | Nobody (archive instead) |
| `categories` | Signed-in | Admin | Admin | Admin |
| `stock_ledger` | Signed-in | RPC only | Nobody | Nobody |
| `profiles` | Signed-in | On sign-up (trigger) | Admin | Cascade only |

### Realtime
`products` and `stock_ledger` are added to the `supabase_realtime` publication. The hook `useRealtimeRefetch` subscribes to changes and refetches (debounced) so every open screen stays current.

---

## 7. Web Application Guide (Frontend)

| Tool | Role |
|------|------|
| React 18 + Vite | UI and dev server |
| React Router 6 | Routing and protected routes |
| Tailwind CSS 3 | Styling (custom palette in `tailwind.config.js`) |
| `@supabase/supabase-js` | Auth, queries, RPC, realtime |

### Routes

| Path | Page | Access |
|------|------|--------|
| `/login` | Sign in / create account | Public |
| `/` | Dashboard | Signed in |
| `/products` | Product list; add/edit/archive for admins | Signed in |
| `/movements/new?product=<id>` | Record movement | Signed in |
| `/ledger` | Ledger with filters | Signed in |

### Notes
- `AuthContext` holds the session and profile; `ProtectedRoute` redirects to `/login`.
- Each page loads its data in a `load()` function and re-runs it on realtime events.
- Database errors (for example "Not enough stock") are shown to the user as toasts, and the Record button is disabled when the preview would go below zero.
- Admin-only buttons are hidden in the UI **and** enforced by RLS, so hiding is never the only protection.
- Responsive from 375 px up, visible focus styles, and the live pulse respects reduced-motion settings.

---

## 8. Local Setup & Environment Configuration

**Prerequisites:** Node.js 18+, Git, a free [Supabase](https://supabase.com) project.

```bash
git clone https://github.com/<your-org>/stockpulse-inventory.git
cd stockpulse-inventory
npm install
cp .env.example .env      # then fill in the two values below
npm run dev               # http://localhost:5173
```

`.env`:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon public key>
```

Find both under **Supabase → Project Settings → API**. Never commit `.env` and never put the service-role key in the frontend.

### Database setup
1. In **SQL Editor**, run these files in order: `001_schema.sql`, `002_immutability.sql`, `003_rls.sql`, `004_functions.sql`, `005_account_roles.sql`.
2. **Authentication → Providers → Email**: for local development, turn off "Confirm email" so sign-up logs in immediately.
3. Run the app and **create your account first** (it becomes the admin).
4. Optional: run `supabase/seed.sql` for sample products and opening stock.
5. Confirm **Database → Replication** lists `products` and `stock_ledger` (migration 004 adds them).

### Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |

### Verify the immutability yourself
In the SQL Editor, both of these must fail:

```sql
update stock_ledger set quantity_change = 999 where id = 1;
delete from stock_ledger where id = 1;
```

---

## 9. Deployment & Demo Checklist

### Deploy on Vercel (or Netlify)
- [ ] Push `main` to GitHub and import the repo
- [ ] Framework preset: Vite. Build `npm run build`, output `dist`
- [ ] Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables
- [ ] Supabase → Authentication → URL Configuration: add the deployed URL as Site URL
- [ ] `vercel.json` and `public/_redirects` already handle SPA routing
- [ ] Smoke test on the live URL: sign in, add a product, record a movement

### Test checklist
- [ ] Sign up two accounts: first is Admin, second is Staff
- [ ] Staff cannot see Add/Edit/Archive; a direct API write is refused by RLS
- [ ] OUT larger than stock is rejected
- [ ] Adjustment without a reason is rejected
- [ ] Two windows side by side: a movement appears in both without reload
- [ ] The two SQL statements above fail
- [ ] Layout checked at 375 px and 1280 px

### Demo script (about 10 minutes)
1. Problem and vision, then the Scrum process: backlog, velocity, burndown (2 min)
2. Admin adds a product with opening stock (1 min)
3. Staff records a stock out; the second window updates live (2 min)
4. Open the ledger; run the failing `update` in SQL to prove immutability (2 min)
5. Dashboard: low-stock list and Restock shortcut (1 min)
6. Retrospective highlights and what we would change (2 min)

### Before submitting
- [ ] Replace placeholder member names in this README and `docs/sprint-plan.md`
- [ ] Fill `docs/sprint-reports/sprint-1.md`, `sprint-2.md`, `sprint-3.md` from the template
- [ ] Add the live URL and repository link at the top of this file

---

## 👥 Contributors

| Name | Acting Role |
|------|-------------|
| Bright Afedi - BC/ITS/24/156 | Product Owner |
| Amoansah Caleb - BC/ITS/24/093 | Scrum Master |
| Benjamin Quansah - BC/ITS/24/173 | Developer (frontend) |
| Mensah Nathaniel -BC/ITS/24/272 | Developer (backend) |
