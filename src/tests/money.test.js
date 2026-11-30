import { describe, it, expect } from "vitest";
import { gourdesToCentimes, centimesToGourdes } from "../utils/money.js";

describe("money", () => {
  it("convertit des gourdes en centimes", () => {
    expect(gourdesToCentimes("100")).toBe(10000);
    expect(gourdesToCentimes("12,50")).toBe(1250);
    expect(gourdesToCentimes("0.1")).toBe(10);
  });

  it("retourne NaN pour une valeur invalide", () => {
    expect(gourdesToCentimes("abc")).toBeNaN();
  });

  it("convertit des centimes en gourdes", () => {
    expect(centimesToGourdes(1250)).toBe(12.5);
  });
});