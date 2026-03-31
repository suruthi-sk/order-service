import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from Config.app_config import settings
from Config.data_base_config import get_db_connection, init_db, close_db

init_db(settings.postgres_dsn)
conn = get_db_connection()
conn.autocommit = True

sql_sp_create_order = """
CREATE OR REPLACE PROCEDURE public.sp_create_order(IN p_user_id integer, IN p_items jsonb, INOUT p_order_id bigint DEFAULT NULL::bigint)
 LANGUAGE plpgsql
AS $procedure$
DECLARE
    v_item        jsonb;
    v_total_price numeric(12,2);
BEGIN
    SELECT COALESCE(SUM(
        (el->>'quantity')::int * (el->>'unit_price')::numeric
    ), 0)
    INTO v_total_price
    FROM jsonb_array_elements(p_items) AS el;

    INSERT INTO orders (user_id, total_price, status)
    VALUES (p_user_id, v_total_price, 'pending')
    RETURNING order_id INTO p_order_id;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        INSERT INTO order_items (order_id, product_id, quantity, price)
        VALUES (
            p_order_id,
            (v_item->>'product_id')::int,
            (v_item->>'quantity')::int,
            (v_item->>'unit_price')::numeric
        );
    END LOOP;
END;
$procedure$
"""

with conn.cursor() as cur:
    cur.execute(sql_sp_create_order)
    print("sp_create_order updated successfully.")

close_db()
