import { describe, it, expect } from "vitest";
import {
  soldePourMoyen,
  comparerSoldes,
  joursDepuis,
} from "../utils/rapprochement.js";

const transactions = [
  { type: "depot", montant: 10000, moyen: "moncash" },
  { type: "depot", montant: 5000, moyen: "natcash" },
  { type: "retrait", montant: 2000, moyen: "moncash" },
];

describe("rapprochement", () => {
  it("calcule le solde par moyen", () => {
    expect(soldePourMoyen(transactions, "tous")).toBe(13000);
    expect(soldePourMoyen(transactions, "moncash")).toBe(8000);
    expect(soldePourMoyen(transactions, "natcash")).toBe(5000);
  });

  it("détecte des soldes identiques", () => {
    expect(comparerSoldes(8000, 8000)).toEqual({ statut: "ok", ecart: 0 });
  });

  it("détecte un solde réel plus élevé", () => {
    expect(comparerSoldes(8000, 9000)).toEqual({ statut: "reel_superieur", ecart: 1000 });
  });

  it("détecte un solde réel plus bas", () => {
    expect(comparerSoldes(8000, 7500)).toEqual({ statut: "reel_inferieur", ecart: -500 });
  });

  it("retourne null si jamais vérifié", () => {
    expect(joursDepuis(null)).toBeNull();
  });

  it("calcule les jours depuis la dernière vérification", () => {
    const avant = new Date("2026-11-20T12:00:00").toISOString();
    const aujourdhui = new Date("2026-11-28T12:00:00");
    expect(joursDepuis(avant, aujourdhui)).toBe(8);
  });
});