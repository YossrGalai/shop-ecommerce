export const money = (n) => `${Number(n).toFixed(2)} TND`;

const CATEGORIES = {
  vetements: { label: "Vêtements", emoji: "👕", hue: 250 },
  accessoires: { label: "Accessoires", emoji: "🎒", hue: 170 },
  chaussures: { label: "Chaussures", emoji: "👟", hue: 20 },
  general: { label: "Général", emoji: "🛍️", hue: 210 },
};

export function catMeta(category) {
  if (CATEGORIES[category]) return CATEGORIES[category];
  const name = category || "general";
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return { label: name.charAt(0).toUpperCase() + name.slice(1), emoji: "🛍️", hue: h };
}

export function formatDate(value) {
  const d = new Date(String(value).replace(" ", "T") + "Z");
  return isNaN(d) ? String(value) : d.toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });
}

export const countItems = (cart) => (cart?.items || []).reduce((n, i) => n + i.quantity, 0);
