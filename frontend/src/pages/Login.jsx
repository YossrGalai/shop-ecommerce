import { useState } from "react";
import { api, setToken } from "../api.js";

export default function Login({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (mode === "register") await api("/auth/register", { method: "POST", body: { email, password } });
      const { access_token } = await api("/auth/login", { method: "POST", body: { email, password } });
      setToken(access_token);
      onLogin(await api("/auth/me"));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <h2>{mode === "login" ? "Connexion" : "Créer un compte"}</h2>
      <form className="col" onSubmit={submit}>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Mot de passe (6+ caractères)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        <button>{mode === "login" ? "Se connecter" : "S'inscrire"}</button>
      </form>
      {error && <p className="msg error">{error}</p>}
      <p>
        <a href="#" onClick={(e) => { e.preventDefault(); setMode(mode === "login" ? "register" : "login"); }}>
          {mode === "login" ? "Pas de compte ? Inscription" : "Déjà un compte ? Connexion"}
        </a>
      </p>
    </section>
  );
}
