import sqlite3

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from .db import get_db
from .deps import create_access_token, get_current_user, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])

EMAIL_PATTERN = r"^[^@\s]+@[^@\s]+$"


class Credentials(BaseModel):
    email: str = Field(pattern=EMAIL_PATTERN)
    password: str = Field(min_length=6)


@router.post("/register", status_code=201)
def register(body: Credentials, db: sqlite3.Connection = Depends(get_db)):
    email = body.email.lower()
    if db.execute("SELECT 1 FROM users WHERE email = ?", (email,)).fetchone():
        raise HTTPException(status_code=409, detail="Email déjà utilisé")
    cur = db.execute(
        "INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'user')",
        (email, hash_password(body.password)),
    )
    db.commit()
    return {"id": cur.lastrowid, "email": email, "role": "user"}


@router.post("/login")
def login(body: Credentials, db: sqlite3.Connection = Depends(get_db)):
    row = db.execute(
        "SELECT id, password_hash FROM users WHERE email = ?", (body.email.lower(),)
    ).fetchone()
    if row is None or not verify_password(body.password, row["password_hash"]):
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")
    return {"access_token": create_access_token(row["id"]), "token_type": "bearer"}


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return user
