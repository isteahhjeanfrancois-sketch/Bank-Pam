import { useState } from "react";
import TransactionList from "../components/TransactionList.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { filtrerTransactions } from "../utils/filtres.js";
import { MOYENS } from "../utils/libelles.js";
import { formatHTG } from "../utils/money.js";

const FILTRES_VIDES = { type: "tous", moyen: "tous", debut: "", fin: "" };

export default function History({ transactions, onModifier, onSupprimer, onRetour }) {
  const [filtres, setFiltres] = useState(FILTRES_VIDES);
  const [aSupprimer, setASupprimer] = useState(null);
  const [erreur, setErreur] = useState("");

  const affichees = filtrerTransactions(transactions, filtres);

  const changer = (champ, valeur) =>
    setFiltres((precedents) => ({ ...precedents, [champ]: valeur }));

  function confirmerSuppression() {
    const resultat = onSupprimer(aSupprimer.id);
    setASupprimer(null);
    setErreur(resultat.ok ? "" : resultat.error);
  }

  return (
    <div>
      <header className="entete">
        <h1>Historique</h1>
        <button className="secondaire" onClick={onRetour}>
          Retour
        </button>
      </header>

      <div className="filtres">
        <label>
          Type
          <select value={filtres.type} onChange={(e) => changer("type", e.target.value)}>
            <option value="tous">Tous</option>
            <option value="depot">Dépôts</option>
            <option value="retrait">Retraits</option>
          </select>
        </label>

        <label>
          Moyen
          <select value={filtres.moyen} onChange={(e) => changer("moyen", e.target.value)}>
            <option value="tous">Tous</option>
            {Object.entries(MOYENS).map(([cle, libelle]) => (
              <option key={cle} value={cle}>
                {libelle}
              </option>
            ))}
          </select>
        </label>

        <label>
          Du
          <input
            type="date"
            value={filtres.debut}
            onChange={(e) => changer("debut", e.target.value)}
          />
        </label>

        <label>
          Au
          <input
            type="date"
            value={filtres.fin}
            onChange={(e) => changer("fin", e.target.value)}
          />
        </label>
      </div>

      <button className="secondaire pleine-largeur" onClick={() => setFiltres(FILTRES_VIDES)}>
        Réinitialiser les filtres
      </button>

      <p className="indice">
        {affichees.length} transaction{affichees.length > 1 ? "s" : ""}
      </p>

      <p className="erreur">{erreur}</p>

      <TransactionList
        transactions={affichees}
        onModifier={onModifier}
        onSupprimer={(t) => {
          setErreur("");
          setASupprimer(t);
        }}
      />

      {aSupprimer && (
        <ConfirmDialog
          message={`Supprimer ce ${
            aSupprimer.type === "depot" ? "dépôt" : "retrait"
          } de ${formatHTG(aSupprimer.montant)} ?`}
          onConfirmer={confirmerSuppression}
          onAnnuler={() => setASupprimer(null)}
        />
      )}
    </div>
  );
}