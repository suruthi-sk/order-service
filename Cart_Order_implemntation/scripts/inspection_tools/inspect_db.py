import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from Config.app_config import settings
from Config.data_base_config import get_db_connection, init_db, close_db

init_db(settings.postgres_dsn)
conn = get_db_connection()
with conn.cursor() as cur:
    cur.execute("SELECT table_name FROM information_schema.tables WHERE table_schema='public'")
    tables = cur.fetchall()
    print("Tables:", tables)

    cur.execute("SELECT column_name FROM information_schema.columns WHERE table_name='items'")
    columns = cur.fetchall()
    print("Items columns:", columns)

    cur.execute("SELECT * FROM items LIMIT 5")
    items = cur.fetchall()
    print("Items:", items)
close_db()
