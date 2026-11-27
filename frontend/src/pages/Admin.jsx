import { useEffect, useState } from "react";
import { api } from "../api.js";

const empty = { name: "", price: "", description: "", category: "general" };

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState("");

  const loadStats = () => api("/admin/stats").then(setStats).catch((e) => setMsg(e.message));
  useEffect(() => {
    loadStats();
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    try {
      await api("/products", { method: "POST", body: { ...form, price: parseFloat(form.price) } });
      setMsg("Produit créé ✔");
      setForm(empty);
      loadStats();
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <section>
      <h2>Administration</h2>
      {stats && (
        <div className="grid">
          <div className="card"><h3>{stats.users}</h3><small>utilisateurs</small></div>
          <div className="card"><h3>{stats.products}</h3><small>produits</small></div>
          <div className="card"><h3>{stats.orders}</h3><small>commandes</small></div>
          <div className="card"><h3>{stats.revenue.toFixed(2)}</h3><small>chiffre d'affaires (TND)</small></div>
        </div>
      )}
      <h3>Ajouter un produit</h3>
      <form className="col" onSubmit={create}>
        <input placeholder="Nom" value={form.name} onChange={set("name")} required />
        <input placeholder="Prix" type="number" step="0.01" min="0.01" value={form.price} onChange={set("price")} required />
        <input placeholder="Description" value={form.description} onChange={set("description")} />
        <input placeholder="Catégorie" value={form.category} onChange={set("category")} />
        <button>Créer</button>
      </form>
      {msg && <p className="msg">{msg}</p>}
    </section>
  );
}
