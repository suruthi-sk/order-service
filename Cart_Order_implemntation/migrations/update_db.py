import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from Config.app_config import settings
from Config.data_base_config import get_db_connection, init_db, close_db

init_db(settings.postgres_dsn)
conn = get_db_connection()
conn.autocommit = True

sql_function = """
CREATE OR REPLACE FUNCTION public.fn_list_orders(p_user_id integer DEFAULT NULL::integer, p_status order_status_enum DEFAULT NULL::order_status_enum, p_page integer DEFAULT 1, p_page_size integer DEFAULT 10)
 RETURNS jsonb
 LANGUAGE plpgsql
AS $function$
DECLARE
    v_total  bigint;
    v_orders jsonb;
    v_offset integer := (p_page - 1) * p_page_size;
BEGIN
    SELECT COUNT(*) INTO v_total
    FROM orders o
    WHERE (p_user_id IS NULL OR o.user_id  = p_user_id)
      AND (p_status  IS NULL OR o.status   = p_status);

    SELECT COALESCE(jsonb_agg(
        jsonb_build_object(
            'order_id',    o.order_id,
            'user_id',     o.user_id,
            'total_price', o.total_price,
            'status',      o.status,
            'created_at',  o.created_at,
            'items', COALESCE(
                (
                    SELECT jsonb_agg(jsonb_build_object(
                        'order_item_id', oi.order_item_id,
                        'order_id',      oi.order_id,
                        'product_id',    oi.product_id,
                        'quantity',      oi.quantity,
                        'unit_price',    oi.unit_price,
                        'total_price',   oi.total_price
                    ))
                    FROM order_items oi
                    WHERE oi.order_id = o.order_id
                ),
                '[]'::jsonb
            )
        )
        ORDER BY o.created_at DESC
    ), '[]'::jsonb)
    INTO v_orders
    FROM orders o
    WHERE (p_user_id IS NULL OR o.user_id = p_user_id)
      AND (p_status  IS NULL OR o.status  = p_status)
    LIMIT  p_page_size
    OFFSET v_offset;

    RETURN jsonb_build_object(
        'total',     v_total,
        'page',      p_page,
        'page_size', p_page_size,
        'orders',    v_orders
    );
END;
$function$
"""

with conn.cursor() as cur:
    cur.execute(sql_function)
    print("Function updated successfully.")

close_db()
