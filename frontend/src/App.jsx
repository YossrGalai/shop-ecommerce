import { useCallback, useEffect, useState } from "react";
import { api, getToken, setToken } from "./api.js";
import { useToast } from "./components/Toast.jsx";
import { Spinner } from "./components/ui.jsx";
import { countItems } from "./utils.js";
import Products from "./pages/Products.jsx";
import Cart from "./pages/Cart.jsx";
import Orders from "./pages/Orders.jsx";
import Login from "./pages/Login.jsx";
import Admin from "./pages/Admin.jsx";

const ROUTES = ["products", "cart", "orders", "login", "admin"];

function readRoute() {
  const r = window.location.hash.replace(/^#\/?/, "") || "products";
  return ROUTES.includes(r) ? r : "products";
}

export default function App() {
  const toast = useToast();
  const [route, setRoute] = useState(readRoute);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!getToken());
  const [cartCount, setCartCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "light");

  const go = useCallback((r) => {
    window.location.hash = `/${r}`;
  }, []);

  // Routage par hash
  useEffect(() => {
    const onHash = () => {
      setRoute(readRoute());
      setMenuOpen(false);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Thème
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("shop_theme", theme);
    } catch {}
  }, [theme]);

  // Session existante
  useEffect(() => {
    if (!getToken()) return;
    api("/auth/me")
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setReady(true));
  }, []);

  // Session expirée
  useEffect(() => {
    const onExpired = () => {
      setToken(null);
      setUser(null);
      toast("Session expirée, reconnectez-vous.", "error");
      go("login");
    };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, [go, toast]);

  // Compteur du panier
  const refreshCart = useCallback(() => {
    if (!getToken()) return setCartCount(0);
    api("/cart").then((c) => setCartCount(countItems(c))).catch(() => {});
  }, []);
  useEffect(() => {
    if (user) refreshCart();
    else setCartCount(0);
  }, [user, refreshCart]);

  // Gardes de navigation
  useEffect(() => {
    if (!ready) return;
    if (!user && ["cart", "orders", "admin"].includes(route)) {
      toast("Connectez-vous pour continuer.", "error");
      go("login");
    } else if (user && route === "admin" && user.role !== "admin") go("products");
    else if (user && route === "login") go("products");
  }, [ready, user, route, go, toast]);

  const onLogin = (u) => {
    setUser(u);
    toast(`Bienvenue ${u.email}`);
    go("products");
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    toast("Vous êtes déconnecté.");
    go("products");
  };

  const link = (r, label, extra) => (
    <a href={`#/${r}`} className={route === r ? "active" : ""} aria-current={route === r ? "page" : undefined}>
      {label}
      {extra}
    </a>
  );

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#/products">
            <span className="brand-mark">🛍️</span>
            <span>Shop</span>
          </a>

          <nav className={`nav ${menuOpen ? "open" : ""}`} aria-label="Navigation principale">
            {link("products", "Produits")}
            {user && link("orders", "Mes commandes")}
            {user?.role === "admin" && link("admin", "Administration")}
          </nav>

          <div className="topbar-actions">
            <button
              className="icon-btn"
              aria-label={theme === "dark" ? "Passer en mode clair" : "Passer en mode sombre"}
              title={theme === "dark" ? "Mode clair" : "Mode sombre"}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>

            {user && (
              <a className="icon-btn cart-link" href="#/cart" aria-label={`Panier, ${cartCount} article(s)`}>
                🛒
                {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
              </a>
            )}

            {user ? (
              <div className="user-chip">
                <span className="avatar" aria-hidden="true">{user.email[0].toUpperCase()}</span>
                <span className="user-email">{user.email}</span>
                <button className="btn ghost sm" onClick={logout}>Déconnexion</button>
              </div>
            ) : (
              <a className="btn primary sm" href="#/login">Connexion</a>
            )}

            <button className="icon-btn menu-btn" aria-label="Ouvrir le menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>
      </header>

      <main className="container" key={route}>
        {!ready ? (
          <div className="center-pad"><Spinner /></div>
        ) : (
          <>
            {route === "products" && <Products user={user} onNeedLogin={() => { toast("Connectez-vous pour ajouter au panier.", "error"); go("login"); }} onCartChange={refreshCart} />}
            {route === "cart" && user && <Cart onCartChange={refreshCart} onOrdered={() => go("orders")} />}
            {route === "orders" && user && <Orders />}
            {route === "admin" && user?.role === "admin" && <Admin />}
            {route === "login" && !user && <Login onLogin={onLogin} />}
          </>
        )}
      </main>

      <footer className="footer">© {new Date().getFullYear()} Shop · Livraison offerte sur toutes les commandes</footer>
    </div>
  );
}
