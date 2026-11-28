import { useEffect, useState } from "react";
import { api } from "../api.js";
import { EmptyState, Spinner } from "../components/ui.jsx";
import { catMeta, formatDate, money } from "../utils.js";

const STATUS = { created: "Commandée", paid: "Payée", shipped: "Expédiée", delivered: "Livrée", cancelled: "Annulée" };

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState({});

  useEffect(() => {
    api("/orders")
      .then((list) => {
        setOrders(list);
        if (list[0]) setOpen({ [list[0].id]: true });
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <EmptyState icon="⚠️" title="Impossible de charger vos commandes" text={error} />;
  if (!orders) return <div className="center-pad"><Spinner /></div>;
  if (orders.length === 0) {
    return (
      <EmptyState
        icon="📦"
        title="Aucune commande pour le moment"
        text="Vos commandes apparaîtront ici après votre premier achat."
        action={<a className="btn primary" href="#/products">Voir les produits</a>}
      />
    );
  }

  return (
    <section className="fade-in">
      <h1 className="page-title">Mes commandes <small>{orders.length}</small></h1>
      <div className="orders">
        {orders.map((o) => {
          const isOpen = !!open[o.id];
          const count = o.items.reduce((n, i) => n + i.quantity, 0);
          return (
            <article key={o.id} className="card order">
              <button className="order-head" aria-expanded={isOpen} onClick={() => setOpen({ ...open, [o.id]: !isOpen })}>
                <div>
                  <strong>Commande #{o.id}</strong>
                  <span className="muted">{formatDate(o.created_at)} · {count} article{count > 1 ? "s" : ""}</span>
                </div>
                <span className={`status ${o.status}`}>{STATUS[o.status] || o.status}</span>
                <strong>{money(o.total)}</strong>
                <span className={`chev ${isOpen ? "up" : ""}`} aria-hidden="true">⌄</span>
              </button>
              {isOpen && (
                <ul className="order-items">
                  {o.items.map((i) => (
                    <li key={i.product_id}>
                      <span>{i.quantity} × {i.name}</span>
                      <span className="muted">{money(i.price * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
