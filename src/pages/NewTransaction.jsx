import TransactionForm from "../components/TransactionForm.jsx";

export default function NewTransaction({ type, solde, onAjouter, onRetour }) {
  function soumettre(donnees) {
    const resultat = onAjouter(donnees);
    if (resultat.ok) onRetour();
    return resultat;
  }

  return (
    <TransactionForm
      type={type}
      solde={solde}
      onSoumettre={soumettre}
      onAnnuler={onRetour}
    />
  );
}