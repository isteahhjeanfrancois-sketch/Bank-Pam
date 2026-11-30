import { formatHTG } from "../utils/money.js";

export default function BalanceCard({ solde }) {
  return (
    <div className="carte-solde">
      <span>Solde d'épargne</span>
      <strong>{formatHTG(solde)}</strong>
    </div>
  );
}