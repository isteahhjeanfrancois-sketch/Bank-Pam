import { describe, it, expect } from "vitest";
import { filtrerTransactions } from "../utils/filtres.js";

const jour = (j) => new Date(`2026-11-${j}T12:00:00`).toISOString();

const donnees = [
  { id: "1", type: "depot", montant: 10000, moyen: "moncash", date: jour("10") },
  { id: "2", type: "retrait", montant: 2000, moyen: "natcash", date: jour("15") },
  { id: "3", type: "depot", montant: 5000, moyen: "natcash", date: jour("20") },
];

const ids = (liste) => liste.map((t) => t.id);

describe("filtres", () => {
  it("sans filtre, trie du plus récent au plus ancien", () => {
    expect(ids(filtrerTransactions(donnees))).toEqual(["3", "2", "1"]);
  });

  it("filtre par type", () => {
    expect(ids(filtrerTransactions(donnees, { type: "depot" }))).toEqual(["3", "1"]);
  });

  it("filtre par moyen", () => {
    expect(ids(filtrerTransactions(donnees, { moyen: "natcash" }))).toEqual(["3", "2"]);
  });

  it("filtre par période", () => {
    const filtres = { debut: "2026-11-12", fin: "2026-11-18" };
    expect(ids(filtrerTransactions(donnees, filtres))).toEqual(["2"]);
  });
});