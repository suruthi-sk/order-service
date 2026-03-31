import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from Config.app_config import settings
from Config.data_base_config import get_db_connection, init_db, close_db

init_db(settings.postgres_dsn)
conn = get_db_connection()
with conn.cursor() as cur:
    cur.execute("SELECT column_name, data_type FROM information_schema.columns WHERE table_name='order_items'")
    print("order_items Columns:")
    print(cur.fetchall())
    
    cur.execute("SELECT column_name, data_type FROM information_schema.columns WHERE table_name='error_logs'")
    print("error_logs Columns:")
    print(cur.fetchall())
close_db()
