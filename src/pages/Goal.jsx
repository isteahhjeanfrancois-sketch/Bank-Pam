import { useState } from "react";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { gourdesToCentimes } from "../utils/money.js";
import { dateDuJour } from "../utils/dates.js";

export default function Goal({ objectif, onEnregistrer, onSupprimer, onRetour }) {
  const [nom, setNom] = useState(objectif ? objectif.nom : "");
  const [montant, setMontant] = useState(
    objectif ? String(objectif.montantCible / 100).replace(".", ",") : ""
  );
  const [dateCible, setDateCible] = useState(objectif ? objectif.dateCible : "");
  const [erreur, setErreur] = useState("");
  const [confirmation, setConfirmation] = useState(false);

  function soumettre(e) {
    e.preventDefault();
    setErreur("");

    const centimes = gourdesToCentimes(montant);
    if (!Number.isFinite(centimes) || centimes <= 0) {
      setErreur("Entrez un montant cible supérieur à 0.");
      return;
    }
    if (!dateCible) {
      setErreur("Choisissez une date cible.");
      return;
    }
    if (dateCible < dateDuJour()) {
      setErreur("La date cible ne peut pas être dans le passé.");
      return;
    }

    onEnregistrer({
      nom: nom.trim() || "Mon objectif",
      montantCible: centimes,
      dateCible,
    });
    onRetour();
  }

  return (
    <form className="formulaire" onSubmit={soumettre}>
      <h2>{objectif ? "Modifier l'objectif" : "Nouvel objectif d'épargne"}</h2>

      <label>
        Nom (facultatif)
        <input
          type="text"
          maxLength={40}
          placeholder="Ex. : Laptop, Voyage, Urgences"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
        />
      </label>

      <label>
        Montant cible (HTG)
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
        Date cible
        <input
          type="date"
          min={dateDuJour()}
          value={dateCible}
          onChange={(e) => setDateCible(e.target.value)}
        />
      </label>

      <p className="erreur">{erreur}</p>

      <div className="actions">
        <button type="button" className="secondaire" onClick={onRetour}>
          Annuler
        </button>
        <button type="submit">Enregistrer</button>
      </div>

      {objectif && (
        <button
          type="button"
          className="danger pleine-largeur"
          onClick={() => setConfirmation(true)}
        >
          Supprimer l'objectif
        </button>
      )}

      {confirmation && (
        <ConfirmDialog
          message="Supprimer cet objectif d'épargne ? Vos transactions ne seront pas touchées."
          onConfirmer={() => {
            onSupprimer();
            onRetour();
          }}
          onAnnuler={() => setConfirmation(false)}
        />
      )}
    </form>
  );
}