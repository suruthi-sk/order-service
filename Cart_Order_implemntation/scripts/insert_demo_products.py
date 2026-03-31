import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from Config.app_config import settings
from Config.data_base_config import get_db_connection, init_db, close_db
from CommonHelper.execute_sp import execute_command

init_db(settings.postgres_dsn)

products = [
    ("Premium Wireless Headphones", "Noise-cancelling over-ear headphones with 30-hour battery life and studio-quality sound.", 299.99, "Electronics", 50, "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800"),
    ("Minimalist Ceramic Mug", "Handcrafted ceramic coffee mug with a sleek matte finish. Perfect for your morning brew.", 24.50, "Home", 120, "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&q=80&w=800"),
    ("Smart Fitness Watch", "Track your health, sleep, and workouts with this water-resistant smartwatch. Features built-in GPS.", 199.00, "Electronics", 35, "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800"),
    ("Organic Cotton T-Shirt", "Ultra-soft, sustainable cotton t-shirt in classic white. Unisex fit.", 35.00, "Apparel", 200, "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=800"),
    ("Leather Weekend Duffel", "Genuine full-grain leather duffel bag, perfect for short trips and weekend getaways.", 145.00, "Accessories", 20, "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&q=80&w=800"),
    ("Aesthetic Desk Lamp", "Modern LED desk lamp with adjustable brightness and color temperature settings.", 89.99, "Home", 45, "https://images.unsplash.com/photo-1518972554746-815237bba84b?auto=format&fit=crop&q=80&w=800"),
    ("Wireless Ergonomic Mouse", "Designed for comfort and productivity. Features silent clicks and multi-device connection.", 55.00, "Electronics", 80, "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=800"),
    ("Polarized Sunglasses", "Classic wayfarer style sunglasses with UV400 sun protection and polarized lenses.", 45.00, "Accessories", 60, "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&q=80&w=800"),
    ("Smart Home Speaker", "Voice-controlled smart speaker with high-fidelity audio and built-in virtual assistant.", 129.50, "Electronics", 40, "https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&q=80&w=800"),
    ("Matte Black Water Bottle", "Insulated stainless steel water bottle keeps drinks cold for 24 hours or hot for 12 hours.", 32.00, "Home", 150, "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=800")
]

try:
    for p in products:
        execute_command(
            "INSERT INTO items (product_name, description, price, category, stock, image_url) VALUES (%s, %s, %s, %s, %s, %s)",
            p
        )
    print("Demo products added successfully!")
except Exception as e:
    print("Error inserting products:", e)
finally:
    close_db()
