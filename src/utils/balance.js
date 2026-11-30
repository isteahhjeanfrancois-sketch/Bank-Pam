// RG1 : solde = somme des dépôts - somme des retraits.
export function computeBalance(transactions) {
  return transactions.reduce(
    (total, t) => (t.type === "depot" ? total + t.montant : total - t.montant),
    0
  );
}

// RG2 et RG3 : valide une transaction avant de l'enregistrer.
export function validateTransaction(type, montant, transactions) {
  if (type !== "depot" && type !== "retrait") {
    return { ok: false, error: "Type de transaction invalide." };
  }
  if (!Number.isInteger(montant) || montant <= 0) {
    return { ok: false, error: "Le montant doit être supérieur à 0." };
  }
  if (type === "retrait" && montant > computeBalance(transactions)) {
    return { ok: false, error: "Solde insuffisant." };
  }
  return { ok: true };
}