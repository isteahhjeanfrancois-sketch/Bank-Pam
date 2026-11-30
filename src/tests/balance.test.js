import { describe, it, expect } from "vitest";
import { computeBalance, validateTransaction } from "../utils/balance.js";

const exemple = [
  { type: "depot", montant: 10000 },
  { type: "retrait", montant: 2500 },
];

describe("balance", () => {
  it("calcule le solde (RG1)", () => {
    expect(computeBalance(exemple)).toBe(7500);
    expect(computeBalance([])).toBe(0);
  });

  it("refuse un retrait supérieur au solde (RG2)", () => {
    expect(validateTransaction("retrait", 8000, exemple).ok).toBe(false);
    expect(validateTransaction("retrait", 7500, exemple).ok).toBe(true);
  });

  it("refuse un montant nul ou négatif (RG3)", () => {
    expect(validateTransaction("depot", 0, exemple).ok).toBe(false);
    expect(validateTransaction("depot", -5, exemple).ok).toBe(false);
  });
});