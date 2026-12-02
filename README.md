# Shop E‑Commerce

## Overview

This repository contains a minimal e‑commerce demo built with a **FastAPI** backend and a **React** frontend powered by **Vite**.  The backend exposes a small REST API for managing products, carts, orders and user authentication.  The frontend is a single‑page application that consumes that API and provides a simple UI for browsing products, adding them to a cart and checking out.

## Project Structure

```
├── backend/          # FastAPI application
│   ├── app/
│   │   ├── main.py          # Application entry point
│   │   ├── products.py      # Product CRUD endpoints
│   │   ├── auth.py          # Authentication routes
│   │   ├── cart.py          # Cart management
│   │   ├── orders.py        # Order handling
│   │   ├── admin.py         # Admin‑only routes
│   │   ├── db.py            # SQLite connection helpers
│   │   └── deps.py          # Dependency helpers
│   └── requirements.txt
├── frontend/         # Vite + React SPA
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── pages/
│   │   │   ├── Products.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Orders.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Admin.jsx
│   │   ├── components/
│   │   │   ├── Toast.jsx
│   │   │   └── ui.jsx
│   │   ├── api.js
│   │   ├── utils.js
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Installation

### Backend

```bash
cd backend
pip install -r requirements.txt
```

The backend uses a SQLite database.  On first run the database tables are created automatically via `init_db()` in `app/main.py`.

### Frontend

```bash
cd frontend
npm install
```

## Running the Application

1. **Start the backend** (default port `8000`):
   ```bash
   cd backend
   uvicorn app.main:app --reload
   ```

2. **Start the frontend** (default port `5173`):
   ```bash
   cd frontend
   npm run dev
   ```

The frontend is configured to allow CORS from `http://localhost:5173`.

## API Endpoints

All API routes are prefixed with `/api`.

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Health check – returns `{"status": "ok"}` |
| `GET` | `/api/products` | List products. Supports optional query params `q` (search) and `category`. |
| `GET` | `/api/products/{product_id}` | Retrieve a single product by ID. |
| `POST` | `/api/products` | Create a new product. Requires admin authentication. |
| `GET` | `/api/cart` | Retrieve current user’s cart. |
| `POST` | `/api/cart` | Add an item to the cart. |
| `POST` | `/api/orders` | Create an order from the current cart. |
| `GET` | `/api/admin/...` | Admin‑only routes (see `admin.py`). |
| `POST` | `/api/auth/login` | User login – returns a JWT token. |
| `POST` | `/api/auth/register` | User registration. |

> **Note**: Authentication is handled via JWT tokens.  The frontend stores the token in local storage and attaches it to subsequent requests.

## Development Notes

* The backend uses `asynccontextmanager` to initialise the SQLite database on startup.
* CORS is configured to allow requests from the Vite dev server.
* The frontend uses React functional components and the Context API for global state.

## Testing

Run the test suite from the repository root:

```bash
pytest
```

The tests cover both backend API endpoints and frontend utilities.

---

**Author**: The Shop E‑Commerce team
