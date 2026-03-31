import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from Config.app_config import settings
from Config.data_base_config import get_db_connection, init_db, close_db

init_db(settings.postgres_dsn)
conn = get_db_connection()
conn.autocommit = True

sql_fn_list_orders = """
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
    WHERE (p_user_id IS NULL OR o.user_id = p_user_id)
      AND (p_status  IS NULL OR o.status = p_status);

    SELECT COALESCE(jsonb_agg(
        jsonb_build_object(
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
                        'total_price',   (oi.quantity * oi.price),
                        'product_name',  i.product_name,
                        'image_url',     i.image_url
                    ))
                    FROM order_items oi
                    LEFT JOIN items i ON i.product_id = oi.product_id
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
      AND (p_status  IS NULL OR o.status = p_status)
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

sql_fn_get_order = """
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
                    'total_price',   (oi.quantity * oi.price),
                    'product_name',  i.product_name,
                    'image_url',     i.image_url
                ))
                FROM order_items oi
                LEFT JOIN items i ON i.product_id = oi.product_id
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
"""

with conn.cursor() as cur:
    cur.execute(sql_fn_list_orders)
    print("fn_list_orders updated successfully with items join.")
    
    cur.execute(sql_fn_get_order)
    print("fn_get_order updated successfully with items join.")

close_db()
