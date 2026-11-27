import { useEffect, useState } from "react";
import { api, getToken, setToken } from "./api.js";
import Products from "./pages/Products.jsx";
import Cart from "./pages/Cart.jsx";
import Orders from "./pages/Orders.jsx";
import Login from "./pages/Login.jsx";
import Admin from "./pages/Admin.jsx";

export default function App() {
  const [page, setPage] = useState("products");
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (getToken()) api("/auth/me").then(setUser).catch(() => setToken(null));
  }, []);

  const logout = () => {
    setToken(null);
    setUser(null);
    setPage("products");
  };

  const onLogin = (u) => {
    setUser(u);
    setPage("products");
  };

  return (
    <>
      <nav>
        <strong>Shop</strong>
        <button onClick={() => setPage("products")}>Produits</button>
        {user && <button onClick={() => setPage("cart")}>Panier</button>}
        {user && <button onClick={() => setPage("orders")}>Commandes</button>}
        {user?.role === "admin" && <button onClick={() => setPage("admin")}>Admin</button>}
        <span className="spacer" />
        {user ? (
          <>
            <span>{user.email}</span>
            <button onClick={logout}>Déconnexion</button>
          </>
        ) : (
          <button onClick={() => setPage("login")}>Connexion</button>
        )}
      </nav>
      <main>
        {page === "products" && <Products user={user} onNeedLogin={() => setPage("login")} />}
        {page === "cart" && user && <Cart onOrdered={() => setPage("orders")} />}
        {page === "orders" && user && <Orders />}
        {page === "admin" && user?.role === "admin" && <Admin />}
        {page === "login" && <Login onLogin={onLogin} />}
      </main>
    </>
  );
}
