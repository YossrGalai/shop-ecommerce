import sqlite3

from fastapi import APIRouter, Depends, HTTPException

from .cart import read_cart
from .db import get_db
from .deps import get_current_user

router = APIRouter(prefix="/api/orders", tags=["orders"])


def build_order(db: sqlite3.Connection, order_row: sqlite3.Row) -> dict:
    items = db.execute(
        "SELECT product_id, name, price, quantity FROM order_items WHERE order_id = ?",
        (order_row["id"],),
    ).fetchall()
    return {
        "id": order_row["id"],
        "items": [dict(i) for i in items],
        "total": order_row["total"],
        "status": order_row["status"],
        "created_at": order_row["created_at"],
    }


@router.post("", status_code=201)
def create_order(user: dict = Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    cart = read_cart(db, user["id"])
    if not cart["items"]:
        raise HTTPException(status_code=400, detail="Le panier est vide")
    cur = db.execute("INSERT INTO orders (user_id, total) VALUES (?, ?)", (user["id"], cart["total"]))
    order_id = cur.lastrowid
    db.executemany(
        "INSERT INTO order_items (order_id, product_id, name, price, quantity) VALUES (?, ?, ?, ?, ?)",
        [(order_id, i["product_id"], i["name"], i["price"], i["quantity"]) for i in cart["items"]],
    )
    db.execute("DELETE FROM cart_items WHERE user_id = ?", (user["id"],))
    db.commit()
    row = db.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone()
    return build_order(db, row)


@router.get("")
def list_orders(user: dict = Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    rows = db.execute("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC", (user["id"],)).fetchall()
    return [build_order(db, r) for r in rows]
