"""
Simple PostgreSQL connection helper using psycopg2.
No ORM (no SQLAlchemy) - plain SQL queries only.
"""
import psycopg2
import psycopg2.extras

# ---- Update these values to match your local PostgreSQL setup ----
DB_CONFIG = {
    "host": "127.0.0.1",  # Use IPv4 to avoid localhost resolving to ::1
    "port": 5432,
    "dbname": "hiremind",
    "user": "postgres",
    "password": "khushi22",
}


def get_connection():
    """Return a new psycopg2 connection."""
    return psycopg2.connect(**DB_CONFIG)


def fetch_all(query, params=None):
    """Run a SELECT query and return a list of dict rows."""
    conn = get_connection()
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
            cur.execute(query, params or ())
            rows = cur.fetchall()
            return [dict(row) for row in rows]
    finally:
        conn.close()


def fetch_one(query, params=None):
    """Run a SELECT query and return a single dict row (or None)."""
    conn = get_connection()
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
            cur.execute(query, params or ())
            row = cur.fetchone()
            return dict(row) if row else None
    finally:
        conn.close()


def execute(query, params=None, returning=False):
    """Run an INSERT/UPDATE/DELETE query. If returning=True, return the returned row."""
    conn = get_connection()
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
            cur.execute(query, params or ())
            result = None
            if returning:
                row = cur.fetchone()
                result = dict(row) if row else None
        conn.commit()
        return result
    finally:
        conn.close()
