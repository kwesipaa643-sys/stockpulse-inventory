# Entity Relationship Diagram

Renders on GitHub, GitLab and most Markdown viewers that support Mermaid.

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "has one"
    CATEGORIES ||--o{ PRODUCTS : "groups"
    PRODUCTS   ||--o{ STOCK_LEDGER : "has movements"
    PROFILES   ||--o{ STOCK_LEDGER : "records"

    PROFILES {
        uuid id PK "= auth.users.id"
        text full_name
        text role "admin | staff"
        timestamptz created_at
    }
    CATEGORIES {
        uuid id PK
        text name UK
    }
    PRODUCTS {
        uuid id PK
        text sku UK
        text name
        uuid category_id FK
        text unit
        int reorder_level
        int current_quantity "derived, RPC-only"
        bool is_active
        timestamptz created_at
    }
    STOCK_LEDGER {
        bigint id PK
        uuid product_id FK
        text movement_type "IN | OUT | ADJUSTMENT"
        int quantity_change "signed, non-zero"
        int balance_after ">= 0"
        text note
        uuid created_by FK
        timestamptz created_at
    }
```

## Design decisions

| Decision | Reason |
|----------|--------|
| Ledger is append-only | Gives a trustworthy audit trail. Triggers block UPDATE, DELETE and TRUNCATE. |
| `balance_after` stored on each row | Any row shows the balance at that moment without summing history. |
| `current_quantity` kept on `products` | Fast reads for lists and dashboards. Only the RPC can change it (trigger-guarded). |
| Products are archived, not deleted | Ledger rows reference products permanently. |
| `quantity_change` is signed | OUT is negative, IN is positive; one sum gives the balance. |
| Adjustment requires a note | Every correction must explain itself. |
| First user becomes admin | Lets a new deployment bootstrap without manual SQL. |

## Invariant

For every product: `current_quantity = sum(quantity_change)` over its ledger rows, and equals the `balance_after` of its latest row.

Check it any time:

```sql
select p.sku, p.current_quantity, coalesce(sum(l.quantity_change), 0) as ledger_sum
from products p left join stock_ledger l on l.product_id = p.id
group by p.id having p.current_quantity <> coalesce(sum(l.quantity_change), 0);
-- returns zero rows when healthy
```
