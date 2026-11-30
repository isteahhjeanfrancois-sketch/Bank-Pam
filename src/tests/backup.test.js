import { describe, it, expect } from "vitest";
import {
  construireSauvegarde,
  validerSauvegarde,
  analyserFichier,
} from "../services/backup.js";

const transactions = [
  { id: "a", type: "depot", montant: 10000, moyen: "moncash", note: "", date: "2026-11-10T12:00:00.000Z" },
  { id: "b", type: "retrait", montant: 2500, moyen: "natcash", note: "test", date: "2026-11-15T12:00:00.000Z" },
];

const objectif = { nom: "Laptop", montantCible: 500000, dateCible: "2027-01-31" };

describe("sauvegarde", () => {
  it("exporte puis réimporte exactement les mêmes données", () => {
    const texte = JSON.stringify(construireSauvegarde(transactions, objectif));
    const resultat = analyserFichier(texte);
    expect(resultat.ok).toBe(true);
    expect(resultat.transactions).toEqual(transactions);
    expect(resultat.objectif).toEqual(objectif);
  });

  it("accepte une sauvegarde sans objectif", () => {
    const texte = JSON.stringify(construireSauvegarde(transactions, null));
    const resultat = analyserFichier(texte);
    expect(resultat.ok).toBe(true);
    expect(resultat.objectif).toBeNull();
  });

  it("refuse un fichier qui n'est pas du JSON", () => {
    expect(analyserFichier("pas du json").ok).toBe(false);
  });

  it("refuse un fichier qui n'est pas une sauvegarde BANK PAM", () => {
    expect(validerSauvegarde({ foo: 1 }).ok).toBe(false);
  });

  it("refuse une transaction invalide", () => {
    const mauvaises = [{ ...transactions[0], montant: -5 }];
    expect(validerSauvegarde(construireSauvegarde(mauvaises, null)).ok).toBe(false);
  });

  it("refuse un solde négatif", () => {
    const seulRetrait = [transactions[1]];
    expect(validerSauvegarde(construireSauvegarde(seulRetrait, null)).ok).toBe(false);
  });

  it("refuse des identifiants en double", () => {
    const doublons = [transactions[0], { ...transactions[0] }];
    expect(validerSauvegarde(construireSauvegarde(doublons, null)).ok).toBe(false);
  });
});