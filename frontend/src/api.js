const TOKEN_KEY = "shop_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export async function api(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error("Serveur injoignable. Vérifiez que le backend est lancé.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // Session expirée : l'application se charge de déconnecter l'utilisateur.
    if (res.status === 401 && token && !path.startsWith("/auth/login")) {
      window.dispatchEvent(new Event("auth:expired"));
    }
    const detail = data && data.detail;
    if (Array.isArray(detail)) throw new Error("Données invalides. Vérifiez les champs saisis.");
    throw new Error(typeof detail === "string" ? detail : `Erreur ${res.status}`);
  }
  return data;
}
