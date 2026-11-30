import BalanceCard from "../components/BalanceCard.jsx";
import GoalProgress from "../components/GoalProgress.jsx";
import { formatHTG } from "../utils/money.js";
import { MOYENS, TYPES } from "../utils/libelles.js";
import { filtrerTransactions } from "../utils/filtres.js";
import { joursDepuis } from "../utils/rapprochement.js";

export default function Home({
  solde,
  transactions,
  objectif,
  dernierRapprochement,
  onNouvelle,
  onHistorique,
  onObjectif,
  onRapprochement,
  onParametres,
  onVerrouiller,
}) {
  const dernieres = filtrerTransactions(transactions).slice(0, 5);

  // Rappel : aucune vérification depuis 7 jours (ou jamais).
  const jours = joursDepuis(dernierRapprochement ? dernierRapprochement.date : null);
  const rappel = transactions.length > 0 && (jours === null || jours >= 7);

  return (
    <div>
      <header className="entete">
        <h1>BANK PAM</h1>
        <div className="entete-actions">
          <button className="mini" onClick={onParametres}>
            Paramètres
          </button>
          <button className="mini" onClick={onVerrouiller}>
            Verrouiller
          </button>
        </div>
      </header>

      <BalanceCard solde={solde} />

      <div className="actions">
        <button onClick={() => onNouvelle("depot")}>+ Dépôt</button>
        <button className="retrait-btn" onClick={() => onNouvelle("retrait")}>
          − Retrait
        </button>
      </div>

      {rappel && (
        <button className="rappel" onClick={onRapprochement}>
          {jours === null
            ? "Vérifiez votre solde réel (MonCash / NatCash)"
            : `Dernière vérification il y a ${jours} jours : vérifier maintenant`}
        </button>
      )}

      <GoalProgress solde={solde} objectif={objectif} onOuvrir={onObjectif} />

      <h3>Dernières transactions</h3>
      {dernieres.length === 0 ? (
        <p className="indice">Aucune transaction pour le moment.</p>
      ) : (
        <ul className="liste">
          {dernieres.map((t) => (
            <li key={t.id} className={t.type}>
              <div>
                <strong>{TYPES[t.type]}</strong>
                <small>
                  {MOYENS[t.moyen] || t.moyen} ·{" "}
                  {new Date(t.date).toLocaleDateString("fr-FR")}
                  {t.note ? ` · ${t.note}` : ""}
                </small>
              </div>
              <span>
                {t.type === "depot" ? "+" : "−"} {formatHTG(t.montant)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <button className="secondaire pleine-largeur" onClick={onHistorique}>
        Voir tout l'historique
      </button>
      <button className="secondaire pleine-largeur" onClick={onRapprochement}>
        Vérifier avec MonCash / NatCash
      </button>
    </div>
  );
}