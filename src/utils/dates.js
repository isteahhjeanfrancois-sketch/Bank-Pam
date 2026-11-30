// Fonctions utilitaires pour les dates (heure locale).

// Retourne le jour local au format AAAA-MM-JJ.
export function versJourLocal(date) {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

export function dateDuJour() {
  return versJourLocal(new Date());
}