import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { useToast } from "../components/Toast.jsx";
import { EmptyState, Modal, ProductSkeletons, Spinner, Stepper, Thumb } from "../components/ui.jsx";
import { catMeta, money } from "../utils.js";

const SORTS = {
  default: "Pertinence",
  "price-asc": "Prix croissant",
  "price-desc": "Prix décroissant",
  name: "Nom (A → Z)",
};

function ProductModal({ product, onClose, onAdd }) {
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    const ok = await onAdd(product, qty);
    setBusy(false);
    if (ok) onClose();
  };

  return (
    <Modal title={product.name} onClose={onClose}>
      <Thumb category={product.category} size="lg" />
      <div className="modal-body">
        <span className="badge" style={{ "--hue": catMeta(product.category).hue }}>{catMeta(product.category).label}</span>
        <h2>{product.name}</h2>
        <p className="lead">{product.description || "Aucune description."}</p>
        <div className="modal-foot">
          <strong className="price big">{money(product.price)}</strong>
          <Stepper value={qty} onChange={setQty} disabled={busy} />
        </div>
        <button className="btn primary block" disabled={busy} onClick={submit}>
          {busy ? <Spinner /> : `Ajouter au panier · ${money(product.price * qty)}`}
        </button>
      </div>
    </Modal>
  );
}

export default function Products({ user, onNeedLogin, onCartChange }) {
  const toast = useToast();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [selected, setSelected] = useState(null);
  const [adding, setAdding] = useState(null);

  const load = useCallback(() => {
    setError("");
    setProducts(null);
    api("/products").then(setProducts).catch((e) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  const categories = useMemo(() => [...new Set((products || []).map((p) => p.category))], [products]);

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    let list = (products || []).filter(
      (p) =>
        (category === "all" || p.category === category) &&
        (!term || p.name.toLowerCase().includes(term) || (p.description || "").toLowerCase().includes(term))
    );
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name, "fr"));
    return list;
  }, [products, q, category, sort]);

  const add = async (product, quantity = 1) => {
    if (!user) {
      onNeedLogin();
      return false;
    }
    setAdding(product.id);
    try {
      await api("/cart/items", { method: "POST", body: { product_id: product.id, quantity } });
      toast(`${quantity > 1 ? quantity + " × " : ""}${product.name} ajouté au panier`);
      onCartChange();
      return true;
    } catch (e) {
      toast(e.message, "error");
      return false;
    } finally {
      setAdding(null);
    }
  };

  const reset = () => {
    setQ("");
    setCategory("all");
    setSort("default");
  };

  return (
    <section className="fade-in">
      <div className="hero">
        <div>
          <h1>Trouvez votre style</h1>
          <p>Une sélection simple de vêtements, accessoires et chaussures. Livraison offerte.</p>
        </div>
        {products && <div className="hero-stat"><strong>{products.length}</strong><span>produits</span></div>}
      </div>

      <div className="toolbar">
        <div className="search">
          <span aria-hidden="true">🔎</span>
          <input type="search" placeholder="Rechercher un produit…" aria-label="Rechercher un produit" value={q} onChange={(e) => setQ(e.target.value)} />
          {q && <button className="icon-btn sm" aria-label="Effacer la recherche" onClick={() => setQ("")}>✕</button>}
        </div>
        <label className="select">
          <span>Trier</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>

      <div className="chips" role="group" aria-label="Filtrer par catégorie">
        <button className={`chip ${category === "all" ? "on" : ""}`} aria-pressed={category === "all"} onClick={() => setCategory("all")}>Tout</button>
        {categories.map((c) => (
          <button key={c} className={`chip ${category === c ? "on" : ""}`} aria-pressed={category === c} onClick={() => setCategory(c)}>
            {catMeta(c).emoji} {catMeta(c).label}
          </button>
        ))}
      </div>

      {error ? (
        <EmptyState icon="⚠️" title="Impossible de charger les produits" text={error} action={<button className="btn primary" onClick={load}>Réessayer</button>} />
      ) : !products ? (
        <ProductSkeletons />
      ) : visible.length === 0 ? (
        <EmptyState icon="🔍" title="Aucun résultat" text="Essayez un autre mot-clé ou une autre catégorie." action={<button className="btn" onClick={reset}>Réinitialiser les filtres</button>} />
      ) : (
        <>
          <p className="count">{visible.length} produit{visible.length > 1 ? "s" : ""}</p>
          <div className="grid">
            {visible.map((p) => (
              <article key={p.id} className="card product">
                <button className="thumb-btn" onClick={() => setSelected(p)} aria-label={`Voir le détail de ${p.name}`}>
                  <Thumb category={p.category} />
                </button>
                <div className="card-body">
                  <span className="badge" style={{ "--hue": catMeta(p.category).hue }}>{catMeta(p.category).label}</span>
                  <h3>{p.name}</h3>
                  <p>{p.description}</p>
                  <div className="card-foot">
                    <strong className="price">{money(p.price)}</strong>
                    <button className="btn primary sm" disabled={adding === p.id} onClick={() => add(p)}>
                      {adding === p.id ? <Spinner /> : "Ajouter"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {selected && <ProductModal product={selected} onClose={() => setSelected(null)} onAdd={add} />}
    </section>
  );
}
