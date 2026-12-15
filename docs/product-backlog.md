# Product Backlog

Estimates are story points (Fibonacci). Priority uses MoSCoW. Team capacity is roughly **22 points per sprint** (67 points total) (4 people, 1 week each).

## Epics

| Epic | Description |
|------|-------------|
| E1 Access | Accounts, sign-in, roles |
| E2 Catalogue | Products and categories |
| E3 Stock movements | Recording stock in/out and adjustments |
| E4 Ledger | Permanent, filterable history |
| E5 Insight | Dashboard and low-stock alerts |
| E6 Delivery | Quality, deployment, documentation |

## Stories

| ID | Epic | User story | Priority | Pts | Sprint |
|----|------|-----------|----------|-----|--------|
| US-01 | E1 | As a visitor, I can create an account with name, email and password so my actions are attributed to me. | Must | 3 | 1 |
| US-02 | E1 | As a user, I can sign in and out so only authorised people see stock data. | Must | 2 | 1 |
| US-03 | E1 | As an admin, the first account created becomes admin and later accounts are staff, so roles exist from day one. | Must | 2 | 1 |
| US-04 | E6 | As the team, we have a repo, Supabase project, schema and CI-free deploy pipeline so we can ship every sprint. | Must | 3 | 1 |
| US-05 | E2 | As an admin, I can add a product with SKU, name, unit, category and reorder level. | Must | 5 | 1 |
| US-06 | E2 | As a user, I can see all products with search and a category filter. | Must | 3 | 1 |
| US-07 | E2 | As an admin, I can edit a product and archive or restore it (never delete) so history stays intact. | Should | 3 | 2 |
| US-08 | E2 | As an admin, I can create a category while adding a product. | Could | 2 | 3 |
| US-09 | E3 | As staff, I can record stock in so received goods are counted. | Must | 5 | 2 |
| US-10 | E3 | As staff, I can record stock out and the system refuses to go below zero. | Must | 3 | 2 |
| US-11 | E3 | As staff, I can record an adjustment with a required reason to correct a miscount. | Must | 3 | 2 |
| US-12 | E3 | As staff, I see the resulting quantity before I submit a movement. | Should | 2 | 2 |
| US-13 | E3 | As an admin, I can enter opening stock when adding a product. | Should | 2 | 3 |
| US-14 | E4 | As a user, I can see every movement with who, when, change and balance after. | Must | 5 | 2 |
| US-15 | E4 | As anyone, I can't edit or delete a ledger entry, even as admin (enforced by the database). | Must | 3 | 2 |
| US-16 | E4 | As a user, I can filter the ledger by product, type and date range. | Should | 3 | 3 |
| US-17 | E1/E4 | As a user, I see stock levels and the ledger update live without refreshing. | Must | 5 | 3 |
| US-18 | E5 | As a user, I see totals, low-stock and out-of-stock counts on a dashboard. | Should | 3 | 3 |
| US-19 | E5 | As a user, I see which products need restocking and can jump to record stock in. | Should | 2 | 3 |
| US-20 | E6 | As the team, we test the full flow on two accounts, fix defects and demo on the live URL. | Must | 5 | 3 |
| US-21 | E6 | As the team, we write sprint reviews, retrospectives and the README. | Must | 3 | 1-3 |

## Acceptance criteria (selected)

**US-10 Stock out**
- Given 5 units in stock, when I record OUT of 6, the movement is rejected with "Not enough stock: 5 in stock, 6 requested".
- Given 5 units in stock, when I record OUT of 5, quantity becomes 0 and the product shows "Out of stock".

**US-15 Immutability**
- Given any ledger row, when anyone (including an admin) runs UPDATE or DELETE, the database raises an error and the row is unchanged.
- Corrections appear as new ADJUSTMENT rows with a reason.

**US-17 Live updates**
- Given two browser windows signed in, when a movement is recorded in one, the other shows the new quantity within about 3 seconds without a reload.

**US-11 Adjustment**
- Submitting an adjustment without a reason is rejected by both the form and the database.

## Definition of Ready
A story is ready when it has: a clear user, an outcome, acceptance criteria, an estimate and no unresolved dependency.

## Definition of Done
- Meets acceptance criteria and is demonstrated in the sprint review
- Reviewed in a pull request by a teammate other than the author
- Works at 375 px and 1280 px widths
- No console errors; errors show a clear message to the user
- Merged to `main` and visible on the deployed site
