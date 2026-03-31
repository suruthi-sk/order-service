# Utility Scripts

Helper scripts for testing, debugging, and maintenance.

## Root Scripts

- `test_checkout.py` - Test checkout flow end-to-end
- `insert_demo_products.py` - Insert demo products into the database

## Inspection Tools (`inspection_tools/`)

Database inspection and debugging utilities:
- `inspect_db.py` - General database inspection
- `check_sp.py` - Check stored procedures
- `check_fn.py` - Check database functions
- `check_columns.py` - Inspect table columns
- `check_orders.py` - Inspect orders table
- `get_fn.py` - Retrieve function definitions

## Usage

### Testing
```bash
python scripts/test_checkout.py
```

### Demo Data
```bash
python scripts/insert_demo_products.py
```

### Debugging
```bash
python scripts/inspection_tools/inspect_db.py
python scripts/inspection_tools/check_sp.py
# etc.
```

**Note:** These scripts are not part of the production application. Use them for development and debugging only.
