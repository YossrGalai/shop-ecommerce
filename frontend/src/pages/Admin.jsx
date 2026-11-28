import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useToast } from "../components/Toast.jsx";
import { Spinner, Thumb } from "../components/ui.jsx";
import { catMeta, money } from "../utils.js";

const empty = { name: "", price: "", description: "", category: "vetements" };
const CATS = ["vetements", "accessoires", "chaussures", "general"];

export default function Admin() {
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState(null);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api("/admin/stats").then(setStats).catch((e) => toast(e.message, "error"));
    api("/products").then(setProducts).catch((e) => toast(e.message, "error"));
  }, [toast]);
  useEffect(load, [load]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const price = parseFloat(form.price);
  const valid = form.name.trim() && price > 0;

  const create = async (e) => {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    try {
      await api("/products", {
        method: "POST",
        body: { name: form.name.trim(), price, description: form.description.trim(), category: form.category.trim() || "general" },
      });
      toast("Produit créé avec succès");
      setForm(empty);
      load();
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const cards = stats && [
    { icon: "👥", label: "Utilisateurs", value: stats.users },
    { icon: "🏷️", label: "Produits", value: stats.products },
    { icon: "📦", label: "Commandes", value: stats.orders },
    { icon: "💰", label: "Chiffre d'affaires", value: money(stats.revenue) },
  ];

  return (
    <section className="fade-in">
      <h1 className="page-title">Administration</h1>

      <div className="stats">
        {!stats
          ? Array.from({ length: 4 }, (_, i) => <div key={i} className="card stat sk" style={{ height: 92 }} />)
          : cards.map((c) => (
              <div key={c.label} className="card stat">
                <span className="stat-icon">{c.icon}</span>
                <div><strong>{c.value}</strong><small>{c.label}</small></div>
              </div>
            ))}
      </div>

      <div className="admin-grid">
        <form className="card form" onSubmit={create}>
          <h2>Ajouter un produit</h2>
          <label>Nom<input placeholder="Ex. Veste en jean" value={form.name} onChange={set("name")} required /></label>
          <label>Prix (TND)<input type="number" step="0.01" min="0.01" placeholder="0.00" value={form.price} onChange={set("price")} required /></label>
          <label>Catégorie
            <input list="cats" value={form.category} onChange={set("category")} />
            <datalist id="cats">{CATS.map((c) => <option key={c} value={c} />)}</datalist>
          </label>
          <label>Description<textarea rows="3" placeholder="Courte description" value={form.description} onChange={set("description")} /></label>
          <button className="btn primary block" disabled={!valid || busy}>{busy ? <Spinner /> : "Créer le produit"}</button>

          <div className="preview">
            <small className="muted">Aperçu</small>
            <div className="preview-row">
              <Thumb category={form.category || "general"} size="sm" />
              <div>
                <strong>{form.name || "Nom du produit"}</strong>
                <span className="muted">{catMeta(form.category).label} · {price > 0 ? money(price) : "—"}</span>
              </div>
            </div>
          </div>
        </form>

        <div className="card">
          <h2>Catalogue {products && <small className="muted">({products.length})</small>}</h2>
          {!products ? (
            <div className="center-pad"><Spinner /></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>#</th><th>Produit</th><th>Catégorie</th><th className="num">Prix</th></tr></thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="muted">{p.id}</td>
                      <td>{p.name}</td>
                      <td><span className="badge" style={{ "--hue": catMeta(p.category).hue }}>{catMeta(p.category).label}</span></td>
                      <td className="num">{money(p.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
