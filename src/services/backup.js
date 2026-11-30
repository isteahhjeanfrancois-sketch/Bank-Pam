import { computeBalance } from "../utils/balance.js";
import { MOYENS } from "../utils/libelles.js";
import { versJourLocal } from "../utils/dates.js";

export const VERSION_SAUVEGARDE = 1;

// Construit l'objet de sauvegarde (le PIN n'est jamais inclus).
export function construireSauvegarde(transactions, objectif) {
  return {
    application: "BANK PAM",
    version: VERSION_SAUVEGARDE,
    exporteLe: new Date().toISOString(),
    transactions,
    objectif: objectif || null,
  };
}

function estTransactionValide(t) {
  return (
    t !== null &&
    typeof t === "object" &&
    typeof t.id === "string" &&
    t.id.length > 0 &&
    (t.type === "depot" || t.type === "retrait") &&
    Number.isInteger(t.montant) &&
    t.montant > 0 &&
    Object.keys(MOYENS).includes(t.moyen) &&
    typeof t.note === "string" &&
    typeof t.date === "string" &&
    !Number.isNaN(new Date(t.date).getTime())
  );
}

function estObjectifValide(o) {
  return (
    o !== null &&
    typeof o === "object" &&
    typeof o.nom === "string" &&
    Number.isInteger(o.montantCible) &&
    o.montantCible > 0 &&
    typeof o.dateCible === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(o.dateCible)
  );
}

// Vérifie le contenu d'une sauvegarde avant de l'importer.
export function validerSauvegarde(donnees) {
  if (!donnees || donnees.application !== "BANK PAM") {
    return { ok: false, error: "Ce fichier n'est pas une sauvegarde BANK PAM." };
  }
  if (donnees.version !== VERSION_SAUVEGARDE) {
    return { ok: false, error: "Version de sauvegarde non prise en charge." };
  }
  if (
    !Array.isArray(donnees.transactions) ||
    !donnees.transactions.every(estTransactionValide)
  ) {
    return { ok: false, error: "Les transactions de la sauvegarde sont invalides." };
  }

  const ids = donnees.transactions.map((t) => t.id);
  if (new Set(ids).size !== ids.length) {
    return { ok: false, error: "La sauvegarde contient des identifiants en double." };
  }

  const objectif = donnees.objectif ?? null;
  if (objectif !== null && !estObjectifValide(objectif)) {
    return { ok: false, error: "L'objectif de la sauvegarde est invalide." };
  }

  if (computeBalance(donnees.transactions) < 0) {
    return { ok: false, error: "Le solde de la sauvegarde serait négatif." };
  }

  // On ne garde que les champs connus.
  const transactions = donnees.transactions.map((t) => ({
    id: t.id,
    type: t.type,
    montant: t.montant,
    moyen: t.moyen,
    note: t.note,
    date: t.date,
  }));

  return {
    ok: true,
    transactions,
    objectif: objectif
      ? {
          nom: objectif.nom,
          montantCible: objectif.montantCible,
          dateCible: objectif.dateCible,
        }
      : null,
  };
}

// Analyse le texte d'un fichier JSON.
export function analyserFichier(texte) {
  let donnees;
  try {
    donnees = JSON.parse(texte);
  } catch {
    return { ok: false, error: "Le fichier n'est pas un JSON valide." };
  }
  return validerSauvegarde(donnees);
}

// F9 : télécharge la sauvegarde sous forme de fichier JSON.
export function telechargerSauvegarde(sauvegarde) {
  const contenu = JSON.stringify(sauvegarde, null, 2);
  const blob = new Blob([contenu], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const lien = document.createElement("a");
  lien.href = url;
  lien.download = `bank-pam-sauvegarde-${versJourLocal(new Date())}.json`;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  URL.revokeObjectURL(url);
}