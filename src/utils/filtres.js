import { versJourLocal } from "./dates.js";

// F8 : filtre par type, moyen et période, puis trie du plus récent au plus ancien.
// "debut" et "fin" sont au format AAAA-MM-JJ (bornes incluses).
export function filtrerTransactions(transactions, filtres = {}) {
  const { type = "tous", moyen = "tous", debut = "", fin = "" } = filtres;

  return transactions
    .filter((t) => {
      if (type !== "tous" && t.type !== type) return false;
      if (moyen !== "tous" && t.moyen !== moyen) return false;
      const jour = versJourLocal(t.date);
      if (debut && jour < debut) return false;
      if (fin && jour > fin) return false;
      return true;
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}