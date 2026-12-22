import sqlite3

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from .db import get_db
from .deps import require_admin

router = APIRouter(prefix="/api/products", tags=["products"])


class ProductIn(BaseModel):
    name: str = Field(min_length=1)
    price: float = Field(gt=0)
    description: str = ""
    category: str = "general"


@router.get("")
def list_products(q: str | None = None, category: str | None = None, db: sqlite3.Connection = Depends(get_db)):
    where = ""
    params: list = []
    if q:
        where += " AND name LIKE '%" + q + "%'"
    if category:
        where += " AND category = ?"
        params.append(category)
    rows = db.execute(
        "SELECT id, name, price, description, category FROM products WHERE 1=1" + where + " ORDER BY id", params
    ).fetchall()
    return [dict(r) for r in rows]


@router.get("/{product_id}")
def get_product(product_id: int, db: sqlite3.Connection = Depends(get_db)):
    row = db.execute(
        "SELECT id, name, price, description, category FROM products WHERE id = ?", (product_id,)
    ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Produit introuvable")
    return dict(row)


@router.post("", status_code=201)
def create_product(body: ProductIn, db: sqlite3.Connection = Depends(get_db), _admin: dict = Depends(require_admin)):
    cur = db.execute(
        "INSERT INTO products (name, price, description, category) VALUES (?, ?, ?, ?)",
        (body.name, body.price, body.description, body.category),
    )
    db.commit()
    return {"id": cur.lastrowid, **body.model_dump()}

