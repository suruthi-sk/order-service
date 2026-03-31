import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from Config.app_config import settings, redis_con
from Config.data_base_config import get_db_connection, init_db, close_db
from ApiService.cart_service import add_to_cart, save_on_checkout
from Models.cart_model import CartItem

init_db(settings.postgres_dsn)

# 1. Add item to cart for user 1
item = CartItem(product_id=1, quantity=2, price=299.99)
add_to_cart(redis_con, 1, item)
print("Item added to cart.")

# 2. Checkout cart for user 1
save_on_checkout(redis_con, 1)
print("Checkout completed.")

# 3. Check orders for user 1
conn = get_db_connection()
with conn.cursor() as cur:
    cur.execute("SELECT order_id, total_price, status FROM orders WHERE user_id = 1;")
    print("Orders after checkout:", cur.fetchall())

close_db()
