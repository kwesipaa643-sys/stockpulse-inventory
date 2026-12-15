# Wireframes (Sprint 1)

Low-fidelity layouts. Desktop shows a sidebar; mobile swaps it for a bottom tab bar. Use these as the reference when producing Figma frames.

## W1 Sign in / Create account

```
+-----------------------------+--------------------------+
|  StockPulse                 |   Sign in                |
|                             |   Welcome back.          |
|  Every unit in, every unit  |                          |
|  out, written down for      |   Email    [___________] |
|  good.                      |   Password [___________] |
|                             |   [ Sign in ]            |
|                             |   New here? Create one   |
+-----------------------------+--------------------------+
Mobile: left panel hidden, form centred under the logo.
```

## W2 Dashboard

```
+----------+----------------------------------------------+
| StockPulse| Dashboard                          o Live    |
|          | [Products] [Units] [Running low] [Out of stock]|
| Dashboard|  24         512        3              1       |
| Products |                                              |
| Record   | Needs restocking        | Latest movements    |
| Ledger   |  Orange juice  [Restock]|  Water   -6  10:42  |
|          |  Hand soap     [Restock]|  Paper  +25  10:15  |
| Ada L.   |  ...                    |  ...                |
| Sign out |                         |                     |
+----------+----------------------------------------------+
```

## W3 Products

```
Products                               o Live  [Add product]
[Search name or SKU] [All categories v] [ ] Show archived
+----------------------------------------------------------+
| Product          | Category | In stock | Status | Actions |
| Bottled water    | Beverages|  54 pcs  | In stock| Record Edit Archive |
| Orange juice 1L  | Beverages|  10 pcs  | Low    | Record Edit Archive |
+----------------------------------------------------------+
Actions Edit/Archive show for admins only.
```

## W4 Add / edit product (modal)

```
+-----------------------------+
| Add product              X  |
| SKU [______]  Unit [pcs ]   |
| Name [____________________] |
| Category [ Beverages     v] |
| Reorder level [__] Opening stock [__] |
|              [Cancel] [Save product]  |
+-----------------------------+
Mobile: slides up as a bottom sheet.
```

## W5 Record movement

```
Record movement
+----------------------------------------+
| Product  [ Choose a product         v] |
| ( Stock in ) ( Stock out ) ( Adjustment )|
| Quantity [____]                        |
| Note     [____________________________]|
| 54 -> 48 pcs                           |
| [ Record movement ]                    |
+----------------------------------------+
Adjustment adds "Add units / Remove units" and makes Reason required.
```

## W6 Ledger

```
Stock ledger                                      o Live
[All products v] [All types v] From [date] To [date]
+--------------------------------------------------------------+
| When        | Product | Type     | Change | Balance | By  | Note |
| 15 Dec 10:42| Water   | Stock out|   -6   |   54    | Ada | #1042|
| 15 Dec 10:15| Paper   | Stock in |  +25   |   25    | Kofi| Delivery |
+--------------------------------------------------------------+
Read-only: no edit or delete controls anywhere.
[ Load more ]
```

## Status colours

| State | Colour | Rule |
|-------|--------|------|
| In stock | Green | quantity > reorder level |
| Low stock | Amber | 0 < quantity <= reorder level |
| Out of stock | Red | quantity = 0 |
| Archived | Grey | is_active = false |
