import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from Config.app_config import settings
from Config.data_base_config import get_db_connection, init_db, close_db

init_db(settings.postgres_dsn)
conn = get_db_connection()
conn.autocommit = True

with conn.cursor() as cur:
    # Add updated_at column to orders table if it doesn't exist
    cur.execute("ALTER TABLE IF EXISTS orders ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP;")
    print("Added updated_at column to orders table.")
    
close_db()
