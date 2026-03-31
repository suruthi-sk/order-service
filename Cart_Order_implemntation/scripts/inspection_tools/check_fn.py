import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from Config.app_config import settings
from Config.data_base_config import get_db_connection, init_db, close_db

init_db(settings.postgres_dsn)
conn = get_db_connection()
with conn.cursor() as cur:
    cur.execute("SELECT proname, pg_get_functiondef(oid) FROM pg_proc WHERE proname IN ('fn_get_order', 'sp_create_order', 'sp_update_order_status');")
    for row in cur.fetchall():
        print(f"--- {row[0]} ---")
        print(row[1])
close_db()
