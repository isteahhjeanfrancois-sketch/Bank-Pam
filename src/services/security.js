// Sécurité : création et vérification du PIN (F1) et blocage après 5 essais (RG5).
// Le PIN n'est jamais stocké en clair : on garde seulement son empreinte SHA-256 + un sel.

const CLE_PIN = "bankpam_pin";
const CLE_TENTATIVES = "bankpam_tentatives";
const MAX_TENTATIVES = 5;
const DUREE_BLOCAGE_MS = 5 * 60 * 1000; // 5 minutes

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
  } catch {
    // Ignoré : le stockage peut être indisponible.
  }
}

function versHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hacher(pin, sel) {
  const donnees = new TextEncoder().encode(sel + pin);
  const empreinte = await crypto.subtle.digest("SHA-256", donnees);
  return versHex(empreinte);
}

function genererSel() {
  return versHex(crypto.getRandomValues(new Uint8Array(16)));
}

export function pinEstDefini() {
  return lire(CLE_PIN, null) !== null;
}

export function pinEstValide(pin) {
  return /^\d{4,6}$/.test(pin);
}

export async function creerPin(pin) {
  if (!pinEstValide(pin)) {
    return { ok: false, error: "Le PIN doit contenir 4 à 6 chiffres." };
  }
  const sel = genererSel();
  const hash = await hacher(pin, sel);
  ecrire(CLE_PIN, { sel, hash });
  ecrire(CLE_TENTATIVES, { echecs: 0, bloqueJusqua: 0 });
  return { ok: true };
}

// Retourne le temps de blocage restant en millisecondes (0 = pas bloqué).
export function tempsBlocageRestant() {
  const etat = lire(CLE_TENTATIVES, { echecs: 0, bloqueJusqua: 0 });
  return Math.max(0, etat.bloqueJusqua - Date.now());
}

export async function verifierPin(pin) {
  if (tempsBlocageRestant() > 0) {
    return { ok: false, bloque: true, error: "Trop d'essais. Veuillez patienter." };
  }

  const stocke = lire(CLE_PIN, null);
  if (!stocke) return { ok: false, error: "Aucun PIN défini." };

  const hash = await hacher(pin, stocke.sel);
  if (hash === stocke.hash) {
    ecrire(CLE_TENTATIVES, { echecs: 0, bloqueJusqua: 0 });
    return { ok: true };
  }

  const etat = lire(CLE_TENTATIVES, { echecs: 0, bloqueJusqua: 0 });
  const echecs = etat.echecs + 1;

  if (echecs >= MAX_TENTATIVES) {
    ecrire(CLE_TENTATIVES, { echecs: 0, bloqueJusqua: Date.now() + DUREE_BLOCAGE_MS });
    return { ok: false, bloque: true, error: "Trop d'essais. Accès bloqué 5 minutes." };
  }

  ecrire(CLE_TENTATIVES, { echecs, bloqueJusqua: 0 });
  const restants = MAX_TENTATIVES - echecs;
  return {
    ok: false,
    error: `PIN incorrect. Il reste ${restants} essai${restants > 1 ? "s" : ""}.`,
  };
}