import { describe, it, expect } from "vitest";
import { calculerProgression } from "../utils/objectif.js";

const aujourdhui = new Date("2026-11-28T12:00:00");
const objectif = { nom: "Test", montantCible: 100000, dateCible: "2026-12-08" };

describe("objectif", () => {
  it("retourne null sans objectif", () => {
    expect(calculerProgression(5000, null, aujourdhui)).toBeNull();
  });

  it("calcule le pourcentage et le reste", () => {
    const p = calculerProgression(25000, objectif, aujourdhui);
    expect(p.pourcentage).toBe(25);
    expect(p.reste).toBe(75000);
    expect(p.atteint).toBe(false);
  });

  it("plafonne à 100 % quand l'objectif est atteint", () => {
    const p = calculerProgression(150000, objectif, aujourdhui);
    expect(p.pourcentage).toBe(100);
    expect(p.reste).toBe(0);
    expect(p.atteint).toBe(true);
  });

  it("calcule les jours restants", () => {
    expect(calculerProgression(0, objectif, aujourdhui).jours).toBe(10);
  });

  it("calcule le montant à épargner par mois", () => {
    const lointain = { ...objectif, dateCible: "2027-01-27" };
    const p = calculerProgression(0, lointain, aujourdhui);
    expect(p.jours).toBe(60);
    expect(p.parMois).toBe(50000);
  });

  it("gère une échéance dépassée", () => {
    const passe = { ...objectif, dateCible: "2026-11-20" };
    const p = calculerProgression(0, passe, aujourdhui);
    expect(p.jours).toBe(-8);
    expect(p.parMois).toBe(0);
  });
});