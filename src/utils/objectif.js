import { versJourLocal } from "./dates.js";

// Convertit un jour AAAA-MM-JJ en millisecondes (minuit UTC) pour comparer des jours.
function jourVersMs(jour) {
  const [annee, mois, j] = jour.split("-").map(Number);
  return Date.UTC(annee, mois - 1, j);
}

// F7 : calcule la progression vers l'objectif d'épargne.
// Tous les montants sont en centimes.
export function calculerProgression(solde, objectif, aujourdhui = new Date()) {
  if (!objectif) return null;

  const cible = objectif.montantCible;
  const atteint = solde >= cible;
  const pourcentage =
    cible > 0
      ? Math.min(100, Math.max(0, Math.floor((solde * 100) / cible)))
      : 0;
  const reste = Math.max(0, cible - solde);

  const jours = Math.round(
    (jourVersMs(objectif.dateCible) - jourVersMs(versJourLocal(aujourdhui))) /
      86400000
  );

  // Montant à mettre de côté par mois (mois de 30 jours) pour atteindre l'objectif.
  const mois = Math.ceil(jours / 30);
  const parMois = !atteint && jours > 0 ? Math.ceil(reste / mois) : 0;

  return { pourcentage, reste, atteint, jours, parMois };
}