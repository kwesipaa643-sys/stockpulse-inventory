# Three-Week Sprint Plan

One-week sprints. Each starts with planning on day 1 and ends with a review and retrospective on day 5.

## Team

| Member | Scrum role | Also responsible for |
|--------|-----------|----------------------|
| _Member 1_ | Product Owner | Backlog order, acceptance criteria, accepting stories |
| _Member 2_ | Scrum Master | Ceremonies, impediments, sprint reports, board hygiene |
| _Member 3_ | Developer | Frontend: pages, components, styling |
| _Member 4_ | Developer | Backend: schema, RPC functions, RLS, deployment |

Everyone reviews pull requests, tests, and presents part of each demo.

## Ceremonies

| Ceremony | When | Length | Output |
|----------|------|--------|--------|
| Sprint planning | Day 1 | 60 min | Sprint goal, sprint backlog |
| Daily stand-up | Daily | 10 min | Shared plan, blockers raised |
| Backlog refinement | Day 3 | 30 min | Next sprint's stories ready |
| Sprint review | Day 5 | 30 min | Working increment demonstrated, feedback captured |
| Retrospective | Day 5 | 30 min | Up to 3 improvement actions |

Stand-up questions: what did I finish, what will I do next, what blocks me.

## Sprint 1: Foundations

**Goal:** A signed-in user can see a product catalogue, and the team can ship to a live URL.

| Stories | Points |
|---------|--------|
| US-01, US-02, US-03, US-04, US-05, US-06, US-21 | 21 |

Deliverables: repo and branching, Supabase project with migrations 001-004, wireframes and ERD signed off, auth, product list and add-product form, first deployment.
Risk: Supabase RLS is unfamiliar. Mitigation: backend developer pairs with frontend on day 2.

## Sprint 2: Core stock flow

**Goal:** Staff can record stock in, out and adjustments, and the ledger is permanent.

| Stories | Points |
|---------|--------|
| US-07, US-09, US-10, US-11, US-12, US-14, US-15 | 24 |

This is 2 points over the 22-point capacity. If Sprint 1 velocity is below 18, the Product Owner moves US-12 to Sprint 3.
Deliverables: `record_stock_movement` RPC, immutability triggers, record-movement page, ledger page.
Risk: race conditions on simultaneous movements. Mitigation: row lock in the RPC, tested with two windows.

## Sprint 3: Live insight and delivery

**Goal:** The app updates live, shows what needs attention, and is demo-ready.

| Stories | Points |
|---------|--------|
| US-08, US-13, US-16, US-17, US-18, US-19, US-20 | 22 |

Deliverables: realtime subscriptions, dashboard, ledger filters, inline categories, opening stock, bug fixes, final deployment, rehearsed demo.
Risk: realtime not enabled on the tables. Mitigation: it is part of migration 004; verify on day 1.

## Burndown tracking

Update the remaining points each day in `docs/sprint-reports/burndown.md`.

## Sprint report template

Copy `docs/sprint-reports/_template.md` to `sprint-1.md`, `sprint-2.md`, `sprint-3.md`.
