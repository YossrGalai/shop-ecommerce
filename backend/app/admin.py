import sqlite3

from fastapi import APIRouter, Depends

from .db import get_db
from .deps import require_admin

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/stats")
def stats(db: sqlite3.Connection = Depends(get_db), _admin: dict = Depends(require_admin)):
    count = lambda table: db.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]  # noqa: E731 (noms de table constants)
    revenue = db.execute("SELECT COALESCE(SUM(total), 0) FROM orders").fetchone()[0]
    return {
        "users": count("users"),
        "products": count("products"),
        "orders": count("orders"),
        "revenue": round(revenue, 2),
    }
