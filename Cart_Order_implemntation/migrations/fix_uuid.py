import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from Config.app_config import settings
from Config.data_base_config import get_db_connection, init_db, close_db

init_db(settings.postgres_dsn)
conn = get_db_connection()
conn.autocommit = True

sql_scripts = [
"""
DROP PROCEDURE IF EXISTS public.sp_create_order(integer, jsonb, bigint);
""",
"""
CREATE OR REPLACE PROCEDURE public.sp_create_order(IN p_user_id integer, IN p_items jsonb, INOUT p_order_id uuid DEFAULT NULL::uuid)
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
    
    -- Generate UUID for new order
    IF p_order_id IS NULL THEN
        p_order_id := gen_random_uuid();
    END IF;

    INSERT INTO orders (order_id, user_id, total_price, status)
    VALUES (p_order_id, p_user_id, v_total_price, 'pending');

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        INSERT INTO order_items (order_item_id, order_id, product_id, quantity, price)
        VALUES (
            gen_random_uuid(),
            p_order_id,
            (v_item->>'product_id')::int,
            (v_item->>'quantity')::int,
            (v_item->>'unit_price')::numeric
        );
    END LOOP;
END;
$procedure$
""",
"""
DROP FUNCTION IF EXISTS public.fn_get_order(bigint);
""",
"""
CREATE OR REPLACE FUNCTION public.fn_get_order(p_order_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
AS $function$
DECLARE
    v_result jsonb;
BEGIN
    SELECT jsonb_build_object(
        'order_id',    o.order_id,
        'user_id',     o.user_id,
        'total_price', o.total_price,
        'status',      o.status,
        'created_at',  o.created_at,
        'updated_at',  o.updated_at,
        'items', COALESCE(
            (
                SELECT jsonb_agg(jsonb_build_object(
                    'order_item_id', oi.order_item_id,
                    'order_id',      oi.order_id,
                    'product_id',    oi.product_id,
                    'quantity',      oi.quantity,
                    'unit_price',    oi.price,
                    'total_price',   (oi.quantity * oi.price)
                ))
                FROM order_items oi
                WHERE oi.order_id = p_order_id
            ),
            '[]'::jsonb
        )
    )
    INTO v_result
    FROM orders o
    WHERE o.order_id = p_order_id;

    RETURN v_result;
END;
$function$
""",
"""
DROP PROCEDURE IF EXISTS public.sp_update_order_status(bigint, order_status_enum);
""",
"""
CREATE OR REPLACE PROCEDURE public.sp_update_order_status(IN p_order_id uuid, IN p_status order_status_enum)
 LANGUAGE plpgsql
AS $procedure$
BEGIN
    UPDATE orders
    SET status     = p_status,
        updated_at = NOW()
    WHERE order_id = p_order_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Order % not found', p_order_id;
    END IF;
END;
$procedure$
"""
]

with conn.cursor() as cur:
    for sql in sql_scripts:
        try:
            cur.execute(sql)
        except Exception as e:
            print(f"Error executing sql: {e}")

print("UUID DB fixes applied.")
close_db()
