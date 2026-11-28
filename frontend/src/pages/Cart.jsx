import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useToast } from "../components/Toast.jsx";
import { EmptyState, Spinner, Stepper, Thumb } from "../components/ui.jsx";
import { countItems, money } from "../utils.js";

export default function Cart({ onOrdered, onCartChange }) {
  const toast = useToast();
  const [cart, setCart] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [ordering, setOrdering] = useState(false);
  const [cats, setCats] = useState({});

  useEffect(() => {
    api("/cart")
      .then(setCart)
      .catch((e) => {
        toast(e.message, "error");
        setCart({ items: [], total: 0 });
      });
    api("/products")
      .then((list) => setCats(Object.fromEntries(list.map((p) => [p.id, p.category]))))
      .catch(() => {});
  }, [toast]);

  // L'API ne propose qu'ajout (+n) et suppression : on combine les deux pour changer la quantité.
  const change = async (item, next) => {
    setBusyId(item.product_id);
    try {
      let data;
      if (next <= 0) {
        data = await api(`/cart/items/${item.product_id}`, { method: "DELETE" });
      } else if (next > item.quantity) {
        data = await api("/cart/items", { method: "POST", body: { product_id: item.product_id, quantity: next - item.quantity } });
      } else {
        await api(`/cart/items/${item.product_id}`, { method: "DELETE" });
        data = await api("/cart/items", { method: "POST", body: { product_id: item.product_id, quantity: next } });
      }
      setCart(data);
      onCartChange();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setBusyId(null);
    }
  };

  const order = async () => {
    setOrdering(true);
    try {
      await api("/orders", { method: "POST" });
      toast("Commande confirmée, merci !");
      onCartChange();
      onOrdered();
    } catch (e) {
      toast(e.message, "error");
      setOrdering(false);
    }
  };

  if (!cart) return <div className="center-pad"><Spinner /></div>;

  if (cart.items.length === 0) {
    return (
      <EmptyState
        icon="🛒"
        title="Votre panier est vide"
        text="Ajoutez des produits pour commencer votre commande."
        action={<a className="btn primary" href="#/products">Découvrir les produits</a>}
      />
    );
  }

  return (
    <section className="fade-in">
      <h1 className="page-title">Mon panier <small>{countItems(cart)} article(s)</small></h1>
      <div className="cart-layout">
        <ul className="cart-list">
          {cart.items.map((i) => (
            <li key={i.product_id} className="cart-row">
              <Thumb category={cats[i.product_id]} size="sm" />
              <div className="cart-info">
                <strong>{i.name}</strong>
                <span className="muted">{money(i.price)} l'unité</span>
              </div>
              <Stepper value={i.quantity} min={0} onChange={(v) => change(i, v)} disabled={busyId === i.product_id} />
              <strong className="line-total">{money(i.price * i.quantity)}</strong>
              <button className="icon-btn danger" aria-label={`Retirer ${i.name}`} disabled={busyId === i.product_id} onClick={() => change(i, 0)}>🗑️</button>
            </li>
          ))}
        </ul>

        <aside className="summary card">
          <h2>Récapitulatif</h2>
          <dl>
            <div><dt>Sous-total</dt><dd>{money(cart.total)}</dd></div>
            <div><dt>Livraison</dt><dd className="free">Offerte</dd></div>
            <div className="total"><dt>Total</dt><dd>{money(cart.total)}</dd></div>
          </dl>
          <button className="btn primary block" disabled={ordering} onClick={order}>
            {ordering ? <Spinner /> : "Passer la commande"}
          </button>
          <a className="link-center" href="#/products">← Continuer mes achats</a>
        </aside>
      </div>
    </section>
  );
}
