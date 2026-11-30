import { useState, useEffect, useCallback } from "react";
import {
  chargerTransactions,
  sauvegarderTransactions,
} from "../services/storage.js";
import { computeBalance, validateTransaction } from "../utils/balance.js";

export function useTransactions() {
  const [transactions, setTransactions] = useState(() => chargerTransactions());

  // Sauvegarde automatique à chaque changement.
  useEffect(() => {
    sauvegarderTransactions(transactions);
  }, [transactions]);

  const solde = computeBalance(transactions);

  // F2 et F3 : ajouter un dépôt ou un retrait.
  const ajouter = useCallback(
    ({ type, montant, moyen, note, date }) => {
      const verification = validateTransaction(type, montant, transactions);
      if (!verification.ok) return verification;

      const nouvelle = {
        id: crypto.randomUUID(),
        type,
        montant,
        moyen: moyen || "moncash",
        note: note || "",
        date: date || new Date().toISOString(),
      };
      setTransactions((precedentes) => [nouvelle, ...precedentes]);
      return { ok: true };
    },
    [transactions]
  );

  // F6 : modifier une transaction (le solde ne doit jamais devenir négatif).
  const modifier = useCallback(
    (id, changements) => {
      const candidates = transactions.map((t) =>
        t.id === id ? { ...t, ...changements } : t
      );
      const modifiee = candidates.find((t) => t.id === id);

      if (!modifiee || !Number.isInteger(modifiee.montant) || modifiee.montant <= 0) {
        return { ok: false, error: "Le montant doit être supérieur à 0." };
      }
      if (computeBalance(candidates) < 0) {
        return { ok: false, error: "Cette modification rendrait le solde négatif." };
      }
      setTransactions(candidates);
      return { ok: true };
    },
    [transactions]
  );

  // F6 : supprimer une transaction (le solde ne doit jamais devenir négatif).
  const supprimer = useCallback(
    (id) => {
      const restantes = transactions.filter((t) => t.id !== id);
      if (computeBalance(restantes) < 0) {
        return { ok: false, error: "Cette suppression rendrait le solde négatif." };
      }
      setTransactions(restantes);
      return { ok: true };
    },
    [transactions]
  );

  return { transactions, solde, ajouter, modifier, supprimer };
}