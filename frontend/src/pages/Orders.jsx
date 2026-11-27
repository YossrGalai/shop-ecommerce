import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api("/orders").then(setOrders).catch((e) => setMsg(e.message));
  }, []);

  return (
    <section>
      <h2>Mes commandes</h2>
      {msg && <p className="msg">{msg}</p>}
      {orders.length === 0 && <p>Aucune commande.</p>}
      {orders.map((o) => (
        <article key={o.id} className="card">
          <h3>Commande #{o.id} — {o.status}</h3>
          <ul>
            {o.items.map((i) => (
              <li key={i.product_id}>{i.quantity} × {i.name} ({i.price.toFixed(2)})</li>
            ))}
          </ul>
          <strong>Total : {o.total.toFixed(2)} TND</strong>
        </article>
      ))}
    </section>
  );
}
