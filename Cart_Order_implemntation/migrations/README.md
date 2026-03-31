# Database Migrations

One-time setup scripts for database schema modifications and fixes. Run these during initial setup only.

## Files
- `add_column.py` - Adds missing columns to tables
- `add_product_info_to_orders.py` - Creates functions for order management
- `update_db.py` - Database schema updates
- `fix_uuid.py` - Fixes UUID-related issues
- `fix_db.py` - General database fixes
- `fix_create_order.py` - Fixes order creation logic

## Usage
Run during initial database setup:
```bash
python migrations/add_column.py
python migrations/add_product_info_to_orders.py
# etc.
```

**Note:** These should be run only once during setup. Subsequent runs may cause errors if the changes are already applied.
