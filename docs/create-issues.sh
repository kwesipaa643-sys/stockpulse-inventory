#!/usr/bin/env bash
# Creates the StockPulse labels, milestones and all 21 issues on GitHub.
# Run ONCE from inside the project folder:   bash docs/create-issues.sh
# Needs the GitHub CLI: install from https://cli.github.com, then run: gh auth login
set -e

if ! command -v gh >/dev/null; then echo "Install the GitHub CLI first: https://cli.github.com"; exit 1; fi
gh auth status >/dev/null 2>&1 || { echo "Run 'gh auth login' first."; exit 1; }

echo "Creating labels..."
gh label create must     --color B8402B --force >/dev/null
gh label create should   --color B7791F --force >/dev/null
gh label create could    --color 5B6B82 --force >/dev/null
gh label create frontend --color 0F8B8D --force >/dev/null
gh label create backend  --color 14233A --force >/dev/null
gh label create docs     --color 2F7D4F --force >/dev/null

echo "Creating milestones..."
for m in "Sprint 1" "Sprint 2" "Sprint 3"; do
  gh api repos/{owner}/{repo}/milestones -f title="$m" >/dev/null 2>&1 || echo "  (milestone '$m' may already exist)"
done

DOD='**Definition of Done**
- [ ] Meets the acceptance criteria
- [ ] Pull request reviewed by a teammate
- [ ] Works at 375 px and 1280 px
- [ ] No console errors
- [ ] Merged to develop'

# usage: mk "Title" "Milestone" "label,label"   (body comes from the heredoc)
mk() {
  local body; body="$(cat)"
  gh issue create --title "$1" --milestone "$2" --label "$3" --body "$body

$DOD" >/dev/null
  echo "  created: $1"
}

echo "Sprint 1 issues..."
mk "US-01 Create account" "Sprint 1" "must,frontend,backend" <<'T'
As a visitor, I can create an account with name, email and password so my actions are attributed to me.

**Acceptance criteria**
- Sign-up form asks for full name, email and password (min 6 characters)
- A profile row is created automatically for the new user
- Errors (email in use, weak password) show a clear message
T
mk "US-02 Sign in and out" "Sprint 1" "must,frontend" <<'T'
As a user, I can sign in and out so only authorised people see stock data.

**Acceptance criteria**
- Valid credentials open the dashboard
- Wrong credentials show an error and do not sign in
- Visiting any page while signed out redirects to /login
- Sign out returns to /login
T
mk "US-03 Admin and staff roles" "Sprint 1" "must,backend" <<'T'
As the team, the first account created becomes admin and later accounts become staff, so roles exist from day one.

**Acceptance criteria**
- First sign-up has role admin in the profiles table
- Second sign-up has role staff
- Staff do not see Add, Edit or Archive on Products
T
mk "US-04 Repo, database and deployment" "Sprint 1" "must,backend,docs" <<'T'
As the team, we have a repo, a Supabase project with the schema, and a live deployment so we can ship every sprint.

**Acceptance criteria**
- GitHub repo with main and develop branches; main requires a pull request
- Migrations 001 to 004 run successfully in Supabase
- App deployed to a public URL with environment variables set
- Live URL added to README
T
mk "US-05 Add a product" "Sprint 1" "must,frontend,backend" <<'T'
As an admin, I can add a product with SKU, name, unit, category and reorder level.

**Acceptance criteria**
- Add product form validates required fields
- Duplicate SKU is rejected with a clear message
- New product appears in the list immediately
- Staff cannot add products (blocked by the database, not only hidden in the UI)
T
mk "US-06 Browse products" "Sprint 1" "must,frontend" <<'T'
As a user, I can see all products with search and a category filter.

**Acceptance criteria**
- List shows name, SKU, category, quantity and status badge
- Search matches name or SKU
- Category filter works and can be cleared
- Empty and loading states are shown
T
mk "US-21 Documentation and sprint reports" "Sprint 1" "must,docs" <<'T'
As the team, we keep the README, sprint reports and burndown up to date.

**Acceptance criteria**
- README has real member names and links
- A sprint report is completed at the end of each sprint
- Burndown updated daily
T

echo "Sprint 2 issues..."
mk "US-07 Edit and archive products" "Sprint 2" "should,frontend" <<'T'
As an admin, I can edit a product and archive or restore it (never delete) so history stays intact.

**Acceptance criteria**
- Edit changes name, SKU, unit, category and reorder level
- Archived products are hidden unless "Show archived" is ticked
- Archived products cannot receive movements
- No delete button exists
T
mk "US-09 Record stock in" "Sprint 2" "must,frontend,backend" <<'T'
As staff, I can record stock in so received goods are counted.

**Acceptance criteria**
- Form takes product, quantity (positive whole number) and optional note
- Quantity on the product increases by the amount entered
- A ledger row is created with the new balance and my name
T
mk "US-10 Record stock out" "Sprint 2" "must,backend" <<'T'
As staff, I can record stock out and the system refuses to go below zero.

**Acceptance criteria**
- With 5 in stock, OUT of 6 is rejected with "Not enough stock: 5 in stock, 6 requested"
- With 5 in stock, OUT of 5 gives quantity 0 and "Out of stock" status
- Two simultaneous requests never produce negative stock
T
mk "US-11 Record an adjustment" "Sprint 2" "must,frontend,backend" <<'T'
As staff, I can record an adjustment with a required reason to correct a miscount.

**Acceptance criteria**
- Adjustment can add or remove units
- Submitting without a reason is rejected by the form and by the database
- The reason is visible in the ledger note
T
mk "US-12 Preview the result" "Sprint 2" "should,frontend" <<'T'
As staff, I see the resulting quantity before I submit a movement.

**Acceptance criteria**
- Preview shows "current -> new" quantity
- Preview turns red and the button is disabled if the result is below zero
T
mk "US-14 View the ledger" "Sprint 2" "must,frontend" <<'T'
As a user, I can see every movement with who, when, change and balance after.

**Acceptance criteria**
- Newest first; columns: when, product, type, change, balance, user, note
- "Load more" fetches older entries
- No edit or delete controls
T
mk "US-15 Ledger cannot be changed" "Sprint 2" "must,backend" <<'T'
As anyone, I can't edit or delete a ledger entry, even as admin, enforced by the database.

**Acceptance criteria**
- UPDATE on stock_ledger fails with an error
- DELETE on stock_ledger fails with an error
- Screenshot of both errors saved in docs/
- Corrections happen only through new ADJUSTMENT rows
T

echo "Sprint 3 issues..."
mk "US-08 Create a category while adding a product" "Sprint 3" "could,frontend" <<'T'
As an admin, I can create a category from the Add product form.

**Acceptance criteria**
- "Add a new category" option reveals a name field
- New category is saved and selected for the product
- Duplicate category names are rejected
T
mk "US-13 Opening stock" "Sprint 3" "should,frontend,backend" <<'T'
As an admin, I can enter opening stock when adding a product.

**Acceptance criteria**
- Opening stock creates an IN ledger row with note "Opening stock"
- Quantity cannot be typed straight into the product (ledger only)
T
mk "US-16 Filter the ledger" "Sprint 3" "should,frontend" <<'T'
As a user, I can filter the ledger by product, type and date range.

**Acceptance criteria**
- Each filter works alone and combined
- Changing a filter resets the list to the first page
- Empty result shows a clear message
T
mk "US-17 Live updates" "Sprint 3" "must,frontend,backend" <<'T'
As a user, I see stock levels and the ledger update live without refreshing.

**Acceptance criteria**
- With two windows open, a movement in one appears in the other within about 3 seconds
- Works on Products, Dashboard and Ledger
- Realtime is enabled on products and stock_ledger
T
mk "US-18 Dashboard summary" "Sprint 3" "should,frontend,backend" <<'T'
As a user, I see totals, low-stock and out-of-stock counts on a dashboard.

**Acceptance criteria**
- Cards show active products, units in stock, running low, out of stock
- Numbers match the database
- Latest 8 movements are listed
T
mk "US-19 Restock shortcut" "Sprint 3" "should,frontend" <<'T'
As a user, I see which products need restocking and can jump to record stock in.

**Acceptance criteria**
- List shows products at or below reorder level
- "Restock" opens Record movement with the product preselected
T
mk "US-20 Test, fix and demo" "Sprint 3" "must,docs" <<'T'
As the team, we test the full flow with two accounts, fix defects and demo on the live URL.

**Acceptance criteria**
- README test checklist completed on the live URL
- Demo rehearsed in 10 minutes or less
- Release tagged v1.0
T

echo "Done: 21 issues created. Open the Issues tab to see them."
