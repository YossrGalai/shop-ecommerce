import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Products({ user, onNeedLogin }) {
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");

  const load = (query = "") =>
    api(`/products${query ? `?q=${encodeURIComponent(query)}` : ""}`)
      .then(setProducts)
      .catch((e) => setMsg(e.message));

  useEffect(() => {
    load();
  }, []);

  const add = async (id) => {
    if (!user) return onNeedLogin();
    try {
      await api("/cart/items", { method: "POST", body: { product_id: id, quantity: 1 } });
      setMsg("Ajouté au panier ✔");
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <section>
      <h2>Produits</h2>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          load(q);
        }}
      >
        <input placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button>Rechercher</button>
      </form>
      {msg && <p className="msg">{msg}</p>}
      <div className="grid">
        {products.map((p) => (
          <article key={p.id} className="card">
            <h3>{p.name}</h3>
            <small>{p.category}</small>
            <p>{p.description}</p>
            <strong>{p.price.toFixed(2)} TND</strong>
            <button onClick={() => add(p.id)}>Ajouter au panier</button>
          </article>
        ))}
      </div>
    </section>
  );
}
