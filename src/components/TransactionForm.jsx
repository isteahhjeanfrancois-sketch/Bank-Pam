import { useState } from "react";
import { gourdesToCentimes, formatHTG } from "../utils/money.js";
import { MOYENS, TYPES } from "../utils/libelles.js";
import { dateDuJour, versJourLocal } from "../utils/dates.js";

// Si "transaction" est fourni, le formulaire sert à modifier (F6).
export default function TransactionForm({
  type,
  solde,
  transaction,
  onSoumettre,
  onAnnuler,
}) {
  const modeEdition = Boolean(transaction);
  const dateInitiale = transaction ? versJourLocal(transaction.date) : dateDuJour();

  const [montant, setMontant] = useState(
    transaction ? String(transaction.montant / 100).replace(".", ",") : ""
  );
  const [moyen, setMoyen] = useState(transaction ? transaction.moyen : "moncash");
  const [date, setDate] = useState(dateInitiale);
  const [note, setNote] = useState(transaction ? transaction.note : "");
  const [erreur, setErreur] = useState("");

  function soumettre(e) {
    e.preventDefault();
    setErreur("");

    const centimes = gourdesToCentimes(montant);
    if (!Number.isFinite(centimes) || centimes <= 0) {
      setErreur("Entrez un montant supérieur à 0.");
      return;
    }

    // On garde l'heure exacte quand c'est possible.
    let dateIso;
    if (modeEdition && date === dateInitiale) {
      dateIso = transaction.date;
    } else if (date === dateDuJour()) {
      dateIso = new Date().toISOString();
    } else {
      dateIso = new Date(`${date}T12:00:00`).toISOString();
    }

    const resultat = onSoumettre({
      type,
      montant: centimes,
      moyen,
      note: note.trim(),
      date: dateIso,
    });

    if (!resultat.ok) setErreur(resultat.error);
  }

  return (
    <form className="formulaire" onSubmit={soumettre}>
      <h2>
        {modeEdition ? `Modifier le ${TYPES[type].toLowerCase()}` : TYPES[type]}
      </h2>

      {type === "retrait" && !modeEdition && (
        <p className="indice">Solde disponible : {formatHTG(solde)}</p>
      )}

      <label>
        Montant (HTG)
        <input
          type="text"
          inputMode="decimal"
          placeholder="0,00"
          autoFocus
          value={montant}
          onChange={(e) => setMontant(e.target.value)}
        />
      </label>

      <label>
        Moyen
        <select value={moyen} onChange={(e) => setMoyen(e.target.value)}>
          {Object.entries(MOYENS).map(([cle, libelle]) => (
            <option key={cle} value={cle}>
              {libelle}
            </option>
          ))}
        </select>
      </label>

      <label>
        Date
        <input
          type="date"
          value={date}
          max={dateDuJour()}
          onChange={(e) => setDate(e.target.value)}
        />
      </label>

      <label>
        Note (facultatif)
        <input
          type="text"
          maxLength={80}
          placeholder="Ex. : épargne du mois"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>

      <p className="erreur">{erreur}</p>

      <div className="actions">
        <button type="button" className="secondaire" onClick={onAnnuler}>
          Annuler
        </button>
        <button type="submit">Enregistrer</button>
      </div>
    </form>
  );
}