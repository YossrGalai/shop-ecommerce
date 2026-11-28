import { useState } from "react";
import { api, setToken } from "../api.js";
import { Spinner } from "../components/ui.jsx";

const EMAIL_RE = /^[^@\s]+@[^@\s]+$/;

function strength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
const LABELS = ["Trop court", "Faible", "Moyen", "Bon", "Excellent"];

export default function Login({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isRegister = mode === "register";
  const score = strength(password);

  const switchMode = (m) => {
    setMode(m);
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!EMAIL_RE.test(email)) return setError("Adresse e-mail invalide.");
    if (password.length < 6) return setError("Le mot de passe doit contenir au moins 6 caractères.");
    setBusy(true);
    try {
      if (isRegister) await api("/auth/register", { method: "POST", body: { email, password } });
      const { access_token } = await api("/auth/login", { method: "POST", body: { email, password } });
      setToken(access_token);
      onLogin(await api("/auth/me"));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <section className="auth fade-in">
      <div className="auth-aside">
        <h2>Bienvenue 👋</h2>
        <ul>
          <li>🛒 Panier enregistré sur votre compte</li>
          <li>📦 Suivi de toutes vos commandes</li>
          <li>🚚 Livraison offerte</li>
        </ul>
      </div>

      <div className="auth-card card">
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={!isRegister} className={!isRegister ? "on" : ""} onClick={() => switchMode("login")}>Connexion</button>
          <button role="tab" aria-selected={isRegister} className={isRegister ? "on" : ""} onClick={() => switchMode("register")}>Inscription</button>
        </div>

        <form className="form" onSubmit={submit} noValidate>
          <label>
            Adresse e-mail
            <input type="email" autoComplete="email" placeholder="vous@exemple.tn" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Mot de passe
            <div className="pw">
              <input type={show ? "text" : "password"} autoComplete={isRegister ? "new-password" : "current-password"} placeholder="6 caractères minimum" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" className="icon-btn sm" aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} onClick={() => setShow(!show)}>{show ? "🙈" : "👁️"}</button>
            </div>
          </label>

          {isRegister && password && (
            <div className="meter" aria-live="polite">
              <div className="bars">{[1, 2, 3, 4].map((n) => <span key={n} className={n <= score ? `on s${score}` : ""} />)}</div>
              <small>{LABELS[score]}</small>
            </div>
          )}

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="btn primary block" disabled={busy}>
            {busy ? <Spinner /> : isRegister ? "Créer mon compte" : "Se connecter"}
          </button>
        </form>
      </div>
    </section>
  );
}
