// Tous les montants sont stockés en CENTIMES (nombres entiers)
// pour éviter les erreurs d'arrondi.

// Convertit des gourdes (nombre ou texte) en centimes.
export function gourdesToCentimes(value) {
  const n = Number(String(value).replace(",", ".").trim());
  if (!Number.isFinite(n)) return NaN;
  return Math.round(n * 100);
}

// Convertit des centimes en gourdes.
export function centimesToGourdes(centimes) {
  return centimes / 100;
}

// Formate un montant en centimes pour l'affichage (ex. 1 250,00 HTG).
export function formatHTG(centimes) {
  const formatted = new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(centimes / 100);
  return `${formatted} HTG`;
}