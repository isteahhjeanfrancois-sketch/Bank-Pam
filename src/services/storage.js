// Lecture et écriture des données dans le stockage local du navigateur.

const CLE_TRANSACTIONS = "bankpam_transactions";
const CLE_OBJECTIF = "bankpam_objectif";

function lire(cle, valeurParDefaut) {
  try {
    const brut = localStorage.getItem(cle);
    return brut ? JSON.parse(brut) : valeurParDefaut;
  } catch {
    return valeurParDefaut;
  }
}

function ecrire(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
    return true;
  } catch {
    return false;
  }
}

export function chargerTransactions() {
  return lire(CLE_TRANSACTIONS, []);
}

export function sauvegarderTransactions(transactions) {
  return ecrire(CLE_TRANSACTIONS, transactions);
}

export function chargerObjectif() {
  return lire(CLE_OBJECTIF, null);
}

export function sauvegarderObjectif(objectif) {
  return ecrire(CLE_OBJECTIF, objectif);
}

// Efface toutes les données de BANK PAM (transactions, objectif, PIN).
export function effacerTout() {
  try {
    Object.keys(localStorage)
      .filter((cle) => cle.startsWith("bankpam_"))
      .forEach((cle) => localStorage.removeItem(cle));
  } catch {
    // Ignoré : le stockage peut être indisponible.
  }
}

// Dernière vérification (rapprochement) avec MonCash / NatCash.
const CLE_RAPPROCHEMENT = "bankpam_rapprochement";

export function chargerRapprochement() {
  return lire(CLE_RAPPROCHEMENT, null);
}

export function sauvegarderRapprochement(rapprochement) {
  return ecrire(CLE_RAPPROCHEMENT, rapprochement);
}