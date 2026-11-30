import { computeBalance } from "./balance.js";
import { versJourLocal } from "./dates.js";

// Solde de BANK PAM pour un moyen précis ("tous" = total).
export function soldePourMoyen(transactions, moyen) {
  if (moyen === "tous") return computeBalance(transactions);
  return computeBalance(transactions.filter((t) => t.moyen === moyen));
}

// Compare le solde de BANK PAM avec le solde réel (en centimes).
// écart > 0 : le solde réel est plus élevé ; écart < 0 : il est plus bas.
export function comparerSoldes(soldeApp, soldeReel) {
  const ecart = soldeReel - soldeApp;
  if (ecart === 0) return { statut: "ok", ecart: 0 };
  return { statut: ecart > 0 ? "reel_superieur" : "reel_inferieur", ecart };
}

function jourVersMs(jour) {
  const [annee, mois, j] = jour.split("-").map(Number);
  return Date.UTC(annee, mois - 1, j);
}

// Nombre de jours depuis une date ISO (null si jamais vérifié).
export function joursDepuis(dateIso, aujourdhui = new Date()) {
  if (!dateIso) return null;
  return Math.round(
    (jourVersMs(versJourLocal(aujourdhui)) - jourVersMs(versJourLocal(dateIso))) /
      86400000
  );
}