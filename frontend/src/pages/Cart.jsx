import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Cart({ onOrdered }) {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api("/cart").then(setCart).catch((e) => setMsg(e.message));
  }, []);

  const remove = (id) => api(`/cart/items/${id}`, { method: "DELETE" }).then(setCart);

  const order = async () => {
    try {
      await api("/orders", { method: "POST" });
      onOrdered();
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <section>
      <h2>Panier</h2>
      {msg && <p className="msg">{msg}</p>}
      {cart.items.length === 0 ? (
        <p>Votre panier est vide.</p>
      ) : (
        <>
          <table>
            <thead>
              <tr><th>Produit</th><th>Prix</th><th>Qté</th><th></th></tr>
            </thead>
            <tbody>
              {cart.items.map((i) => (
                <tr key={i.product_id}>
                  <td>{i.name}</td>
                  <td>{i.price.toFixed(2)}</td>
                  <td>{i.quantity}</td>
                  <td><button onClick={() => remove(i.product_id)}>Retirer</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p><strong>Total : {cart.total.toFixed(2)} TND</strong></p>
          <button onClick={order}>Commander</button>
        </>
      )}
    </section>
  );
}
