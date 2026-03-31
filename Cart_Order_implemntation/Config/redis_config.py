from ApiService.cart_service import save_on_ttl_expiry
from redis.exceptions import ConnectionError as RedisConnectionError, TimeoutError as RedisTimeoutError
import subprocess
import time

TTL_SECONDS = 86400  # 1 day

# ── Redis bootstrap (WSL version) ─────────────────────────────
def ensure_redis_running(redis_con, settings) -> None:
    try:
        redis_con.ping()
        print("✅  Redis is already running.")
        return
    except (RedisConnectionError, RedisTimeoutError):
        pass

    print("⚠️   Redis not reachable — attempting to start via WSL …")

    try:
        # Start Redis using the native service manager inside WSL
        subprocess.run(
            ["wsl", "sudo", "service", "redis-server", "start"],
            check=True,
            capture_output=True,
            text=True,
        )

        for attempt in range(10):
            time.sleep(1)
            try:
                redis_con.ping()
                print(f"✅  Redis reachable after {attempt + 1}s.")
                return
            except (RedisConnectionError, RedisTimeoutError):
                print(f"   … waiting ({attempt + 1}/10)")

        raise RuntimeError("Redis did not become reachable within 10 seconds.")

    except FileNotFoundError:
        print("⚠️   WSL not found. Make sure WSL is installed and Redis is set up inside it.")
    except subprocess.CalledProcessError as e:
        print(f"⚠️   Failed to start Redis via WSL: {e.stderr}")
        print("💡  Run manually: wsl sudo service redis-server start")


# ── Scheduler job: save + clear Redis carts near TTL expiry ──────────────────
def _check_ttl_expiry(redis_con) -> None:
    """
    Runs every hour via APScheduler.

    For each 'cart:*' key in Redis:
      - No TTL set  -> assign TTL_SECONDS (prevents keys living forever)
      - TTL expired -> sync to SQL first, THEN delete Redis key

    Order matters: save_on_ttl_expiry reads the key BEFORE it is deleted.
    If we deleted first, the data would be gone before SQL could save it.
    """

    keys = redis_con.keys("cart:*")
    for key in keys:
        ttl = redis_con.ttl(key)
        if ttl == -1:
            # No TTL assigned yet — set one
            redis_con.expire(key, TTL_SECONDS)
        elif ttl <= 0:
            # Key expired — sync to SQL before deleting
            user_id = key.split(":", 1)[1]
            try:
                save_on_ttl_expiry(redis_con, user_id)
            except Exception as e:
                print(f"⚠️   TTL expiry sync failed for user {user_id}: {e}")
            finally:
                # Always delete even if SQL sync failed — stale key should not stay
                redis_con.delete(key)
