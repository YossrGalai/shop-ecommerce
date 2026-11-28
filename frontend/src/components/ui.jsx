import { useEffect } from "react";
import { catMeta } from "../utils.js";

export const Spinner = () => <span className="spinner" aria-label="Chargement" />;

export function Thumb({ category, size = "md" }) {
  const m = catMeta(category);
  return (
    <div className={`thumb ${size}`} style={{ "--hue": m.hue }} aria-hidden="true">
      <span>{m.emoji}</span>
    </div>
  );
}

export function EmptyState({ icon, title, text, action }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function Stepper({ value, onChange, min = 1, max = 99, disabled }) {
  return (
    <div className="stepper" role="group" aria-label="Quantité">
      <button type="button" aria-label="Diminuer la quantité" disabled={disabled || value <= min} onClick={() => onChange(value - 1)}>−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label="Augmenter la quantité" disabled={disabled || value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-close" aria-label="Fermer" onClick={onClose}>✕</button>
        {children}
      </div>
    </div>
  );
}

export function ProductSkeletons({ count = 8 }) {
  return (
    <div className="grid">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card product skeleton-card">
          <div className="sk sk-thumb" />
          <div className="card-body">
            <div className="sk sk-line short" />
            <div className="sk sk-line" />
            <div className="sk sk-line" />
          </div>
        </div>
      ))}
    </div>
  );
}
