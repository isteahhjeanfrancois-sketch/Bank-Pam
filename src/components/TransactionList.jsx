import { formatHTG } from "../utils/money.js";
import { MOYENS, TYPES } from "../utils/libelles.js";

export default function TransactionList({ transactions, onModifier, onSupprimer }) {
  if (transactions.length === 0) {
    return <p className="indice">Aucune transaction.</p>;
  }

  return (
    <ul className="liste">
      {transactions.map((t) => (
        <li key={t.id} className={t.type}>
          <div>
            <strong>{TYPES[t.type]}</strong>
            <small>
              {MOYENS[t.moyen] || t.moyen} ·{" "}
              {new Date(t.date).toLocaleDateString("fr-FR")}
              {t.note ? ` · ${t.note}` : ""}
            </small>
          </div>
          <div className="droite">
            <span>
              {t.type === "depot" ? "+" : "−"} {formatHTG(t.montant)}
            </span>
            <div className="mini-actions">
              <button className="mini" onClick={() => onModifier(t)}>
                Modifier
              </button>
              <button className="mini danger" onClick={() => onSupprimer(t)}>
                Supprimer
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}