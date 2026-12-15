# Team Checklist: 3 Sprints, Day by Day

Roles: **PO** Product Owner, **SM** Scrum Master, **FE** frontend developer, **BE** backend developer.
Everyone: attends every ceremony, reviews at least one pull request per sprint, commits their own work.

Evidence to keep for your instructor: board screenshots, sprint reports, burndown, PR history, review notes.

---

## Before Sprint 1 (Day 0, 1 hour, whole team)

- [ ] SM creates the GitHub repo and board (columns: Backlog, Sprint, In progress, Review, Done)
- [ ] Everyone clones the starter project and runs `npm install`
- [ ] BE creates the Supabase project and shares access with the team
- [ ] Agree working hours, a chat channel and stand-up time
- [ ] Each member reads `docs/product-backlog.md` and `docs/sprint-plan.md`

---

## Sprint 1: Foundations (Week 1)

**Goal:** A signed-in user sees the product catalogue, and the team can ship to a live URL.

| Day | Do | Who |
|-----|----|-----|
| **1** | **Sprint planning (60 min).** PO presents the goal; team confirms US-01 to 06 and 21; split into tasks on the board; each member picks owned stories. | All |
| | Create `develop` branch, protect `main` (PR required). | SM, BE |
| | Run migrations 001-004 in Supabase; enable email provider. | BE |
| **2** | Stand-up. Get the app running locally with `.env`. | All |
| | Review and own the auth code (US-01/02/03): sign up, sign in, first user is admin. | FE |
| | Pair on RLS: read `003_rls.sql`, explain each policy to the team. | BE + FE |
| | Update burndown. | SM |
| **3** | Stand-up. Product list and add-product form (US-05/06): review, test, fix. | FE |
| | Deploy to Vercel with env vars; share live URL. | BE |
| | **Refinement (30 min):** PO prepares Sprint 2 stories, adds missing acceptance criteria. | PO, All |
| **4** | Stand-up. Pull requests open for every story; each reviewed by someone else. | All |
| | Test: sign up two accounts, confirm second is staff and cannot see Add product. | PO |
| | Wireframes: recreate W1-W6 in Figma (or screenshot `docs/wireframes.md`) and link in README. | FE |
| **5** | Stand-up. Merge approved PRs to `main`; redeploy. | All |
| | **Sprint review (30 min):** demo on the live URL; PO accepts or rejects each story against its criteria; record feedback. | All |
| | **Retrospective (30 min):** went well / didn't / up to 3 actions with owners. | SM leads |
| | Fill `docs/sprint-reports/sprint-1.md`, record real velocity. | SM |

**Sprint 1 exit check**
- [ ] Live URL works for sign-in and the product list
- [ ] Every merged story has a reviewed PR
- [ ] Sprint 1 report and burndown filled with real numbers
- [ ] README has real names and links

---

## Sprint 2: Core stock flow (Week 2)

**Goal:** Staff can record stock in, out and adjustments, and the ledger is permanent.

| Day | Do | Who |
|-----|----|-----|
| **1** | **Sprint planning.** Use Sprint 1 velocity to decide scope. If velocity is under 18, move US-12 to Sprint 3. Tasks on the board. | All |
| **2** | Stand-up. Read `record_stock_movement` line by line; test each rule in the SQL Editor (IN, OUT too large, ADJUSTMENT with no note). | BE |
| | Record-movement page (US-09 to 12): test the preview and disabled button. | FE |
| | Update burndown. | SM |
| **3** | Stand-up. Ledger page (US-14) and edit/archive product (US-07). | FE |
| | Prove immutability (US-15): run the `update` and `delete` from README section 8 and screenshot the errors. | BE |
| | **Refinement:** PO prepares Sprint 3 stories; confirm US-17 realtime acceptance test. | PO, All |
| **4** | Stand-up. PRs reviewed and merged. | All |
| | Run the ledger invariant query in `docs/erd.md`; it must return zero rows. | BE |
| | Concurrency test: two windows record OUT at the same time on a product with little stock; stock must never go negative. | PO, FE |
| **5** | Stand-up. Merge, redeploy. | All |
| | **Sprint review:** demo a full flow: add product with opening stock, stock out, adjustment, ledger. | All |
| | **Retrospective:** check whether last sprint's actions were done. | SM leads |
| | Fill `sprint-2.md`. | SM |

**Sprint 2 exit check**
- [ ] OUT larger than stock is rejected with a clear message
- [ ] Adjustment without a reason is rejected
- [ ] Screenshots of the failed `update` and `delete` saved in `docs/`
- [ ] Sprint 2 report and burndown filled

---

## Sprint 3: Live insight and delivery (Week 3)

**Goal:** The app updates live, shows what needs attention, and is demo-ready.

| Day | Do | Who |
|-----|----|-----|
| **1** | **Sprint planning.** Confirm US-08, 13, 16 to 20. Verify Realtime is enabled on `products` and `stock_ledger`. | All |
| **2** | Stand-up. Test live updates in two windows on the live URL (US-17). | FE, BE |
| | Dashboard and restock list (US-18/19): verify numbers against the database. | FE |
| **3** | Stand-up. Ledger filters (US-16) and inline category and opening stock (US-08/13). | FE |
| | Security pass: staff account tries an admin action through the browser console; RLS must refuse. | BE |
| **4** | Stand-up. **Feature freeze.** Bug fixing only. Run the full test checklist in README section 9 on the live URL. | All |
| | Check at 375 px and 1280 px. | FE |
| | Rehearse the demo once with a timer (target 10 min). | All |
| **5** | Final merge and deploy; tag release `v1.0`. | BE |
| | **Final review and demo.** | All |
| | **Retrospective** on the whole project: what Scrum practices helped, what you would change. | SM leads |
| | Fill `sprint-3.md`; finish README placeholders. | SM |

**Final submission check**
- [ ] Live URL and repo link in README
- [ ] Real member names everywhere
- [ ] Three sprint reports, burndown, backlog with final statuses
- [ ] Every member has commits and reviewed PRs under their own name
- [ ] Demo rehearsed

---

## Daily stand-up (10 minutes, same time each day)

Each person answers: what did I finish, what will I do next, what blocks me. Blockers go to the SM, who resolves or escalates the same day. Update the board during or right after.

## Common problems

| Problem | Fix |
|---------|-----|
| "Not connected" notice on login | `.env` missing or dev server not restarted |
| No live updates | Realtime not enabled on the tables; rerun migration 004 |
| Admin buttons missing for your account | You were not the first sign-up; change your role in the `profiles` table |
| Sign-up works but cannot sign in | Email confirmation is on; confirm the email or turn it off for development |
