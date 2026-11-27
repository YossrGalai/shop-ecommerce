import sqlite3

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from .db import get_db
from .deps import get_current_user

router = APIRouter(prefix="/api/cart", tags=["cart"])


class CartItemIn(BaseModel):
    product_id: int
    quantity: int = Field(ge=1, le=99)


def read_cart(db: sqlite3.Connection, user_id: int) -> dict:
    rows = db.execute(
        """SELECT p.id AS product_id, p.name, p.price, c.quantity
           FROM cart_items c JOIN products p ON p.id = c.product_id
           WHERE c.user_id = ? ORDER BY p.id""",
        (user_id,),
    ).fetchall()
    items = [dict(r) for r in rows]
    total = round(sum(i["price"] * i["quantity"] for i in items), 2)
    return {"items": items, "total": total}


@router.get("")
def get_cart(user: dict = Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    return read_cart(db, user["id"])


@router.post("/items", status_code=201)
def add_item(body: CartItemIn, user: dict = Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    if db.execute("SELECT 1 FROM products WHERE id = ?", (body.product_id,)).fetchone() is None:
        raise HTTPException(status_code=404, detail="Produit introuvable")
    db.execute(
        """INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)
           ON CONFLICT(user_id, product_id) DO UPDATE SET quantity = quantity + excluded.quantity""",
        (user["id"], body.product_id, body.quantity),
    )
    db.commit()
    return read_cart(db, user["id"])


@router.delete("/items/{product_id}")
def remove_item(product_id: int, user: dict = Depends(get_current_user), db: sqlite3.Connection = Depends(get_db)):
    db.execute("DELETE FROM cart_items WHERE user_id = ? AND product_id = ?", (user["id"], product_id))
    db.commit()
    return read_cart(db, user["id"])
