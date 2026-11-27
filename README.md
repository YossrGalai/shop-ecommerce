# shop-ecommerce

Site e-commerce minimaliste servant de **dépôt cible** à l'agent Git piloté par Slack (voir le contrat d'équipe).
Backend **FastAPI + SQLite + JWT**, frontend **React + Vite**.

## Structure

```
shop-ecommerce/
├─ backend/
│  ├─ app/
│  │  ├─ main.py       app FastAPI, CORS, routeurs
│  │  ├─ db.py         SQLite, schéma, données de départ
│  │  ├─ deps.py       JWT, hash des mots de passe, get_current_user, require_admin
│  │  ├─ products.py   P1  catalogue
│  │  ├─ cart.py       P2  panier
│  │  ├─ orders.py     P2  commandes
│  │  ├─ auth.py       P3  inscription / connexion
│  │  └─ admin.py      P3  statistiques
│  ├─ tests/           pytest (un fichier par domaine)
│  ├─ requirements.txt
│  └─ .env.example
├─ frontend/src/pages/ Products, Cart, Orders, Login, Admin (.jsx)
├─ pytest.ini          permet de lancer `pytest -q` depuis la racine (TEST_COMMAND de l'agent)
└─ .github/workflows/ci.yml
```

## Lancer en local

**Backend** (Python 3.11+) :

```bash
python -m venv .venv && source .venv/bin/activate     # Windows : .venv\Scripts\activate
pip install -r backend/requirements.txt
cp backend/.env.example backend/.env                  # puis éditer SECRET_KEY, ADMIN_PASSWORD
cd backend && uvicorn app.main:app --reload           # http://127.0.0.1:8000/docs
```

**Frontend** (Node 18+) :

```bash
cd frontend && npm install && npm run dev             # http://localhost:5173 (proxy /api -> :8000)
```

Le compte admin est créé au démarrage à partir de `ADMIN_EMAIL` / `ADMIN_PASSWORD` du `.env`.
Les utilisateurs créés via « Inscription » ont le rôle `user`.

## Tests

Depuis la racine du dépôt (c'est la commande utilisée par l'agent : `TEST_COMMAND=pytest -q`) :

```bash
pytest -q
```

## API

| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/api/products?q=&category=` | public | liste / recherche |
| GET | `/api/products/{id}` | public | détail |
| POST | `/api/products` | admin | créer un produit |
| POST | `/api/auth/register` | public | `{email, password}` → `{id, email, role}` |
| POST | `/api/auth/login` | public | → `{access_token, token_type}` |
| GET | `/api/auth/me` | connecté | `{id, email, role}` |
| GET | `/api/cart` | connecté | `{items, total}` |
| POST | `/api/cart/items` | connecté | `{product_id, quantity}` |
| DELETE | `/api/cart/items/{product_id}` | connecté | retire une ligne |
| POST | `/api/orders` | connecté | transforme le panier en commande |
| GET | `/api/orders` | connecté | historique |
| GET | `/api/admin/stats` | admin | `{users, products, orders, revenue}` |

Produit : `{ "id", "name", "price", "description", "category" }`.
Commande : `{ "id", "items": [...], "total", "status": "created", "created_at" }`.

## Failles de démonstration (scénario 1 du contrat)

Le code livré est **sain**. Pour la démo de `/agent audit`, chacun plante sa faille sur une branche
(ou directement avant la démo), puis la liste ici. Exemples prêts à coller :

1. **SQL injection** (`backend/app/products.py`, dans `list_products`) — remplacer le bloc `if q:` par :
   ```python
   if q:
       sql += " AND name LIKE '%" + q + "%'"
   ```
2. **XSS** (`frontend/src/pages/Products.jsx`) — remplacer `<p>{p.description}</p>` par :
   ```jsx
   <p dangerouslySetInnerHTML={{ __html: p.description }} />
   ```
3. **Secret exposé** (`backend/app/main.py`) — ajouter en haut du fichier :
   ```python
   PAYMENT_API_KEY = "demo_9f8e7d6c5b4a39281706"
   ```

Failles plantées (à remplir) :

- [ ] SQL injection : `backend/app/products.py`
- [ ] XSS : `frontend/src/pages/Products.jsx`
- [ ] Secret : `backend/app/main.py`

## Règles de l'équipe

- Branches `feature/<nom>`, Pull Request vers `main`, jamais de push direct sur `main`.
- Les secrets restent dans `backend/.env` (ignoré par git).
- Les branches créées par l'agent s'appellent `agent/<task_id>-<slug>`.
