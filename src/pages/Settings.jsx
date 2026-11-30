import { useState, useRef } from "react";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import {
  construireSauvegarde,
  telechargerSauvegarde,
  analyserFichier,
} from "../services/backup.js";
import {
  sauvegarderTransactions,
  sauvegarderObjectif,
  effacerTout,
} from "../services/storage.js";
import { verifierPin, creerPin, pinEstValide } from "../services/security.js";

const pluriel = (n) => (n > 1 ? "s" : "");

export default function Settings({ transactions, objectif, onRetour }) {
  // Sauvegarde
  const [messageSauvegarde, setMessageSauvegarde] = useState("");
  const [erreurSauvegarde, setErreurSauvegarde] = useState("");
  const [aImporter, setAImporter] = useState(null);
  const champFichier = useRef(null);

  // Changement de PIN
  const [ancienPin, setAncienPin] = useState("");
  const [nouveauPin, setNouveauPin] = useState("");
  const [confirmationPin, setConfirmationPin] = useState("");
  const [messagePin, setMessagePin] = useState("");
  const [erreurPin, setErreurPin] = useState("");
  const [pinEnCours, setPinEnCours] = useState(false);

  // Effacement
  const [confirmationEffacement, setConfirmationEffacement] = useState(false);

  function exporter() {
    setErreurSauvegarde("");
    telechargerSauvegarde(construireSauvegarde(transactions, objectif));
    const n = transactions.length;
    setMessageSauvegarde(`Sauvegarde exportée (${n} transaction${pluriel(n)}).`);
  }

  async function choisirFichier(e) {
    const fichier = e.target.files[0];
    e.target.value = ""; // permet de rechoisir le même fichier
    setMessageSauvegarde("");
    setErreurSauvegarde("");
    if (!fichier) return;

    try {
      const texte = await fichier.text();
      const resultat = analyserFichier(texte);
      if (!resultat.ok) {
        setErreurSauvegarde(resultat.error);
        return;
      }
      setAImporter(resultat);
    } catch {
      setErreurSauvegarde("Impossible de lire ce fichier.");
    }
  }

  function confirmerImport() {
    const transactionsOk = sauvegarderTransactions(aImporter.transactions);
    const objectifOk = sauvegarderObjectif(aImporter.objectif);
    setAImporter(null);
    if (!transactionsOk || !objectifOk) {
      setErreurSauvegarde("Échec de l'enregistrement des données.");
      return;
    }
    window.location.reload();
  }

  async function changerPin(e) {
    e.preventDefault();
    if (pinEnCours) return;
    setMessagePin("");
    setErreurPin("");

    if (!pinEstValide(nouveauPin)) {
      setErreurPin("Le nouveau PIN doit contenir 4 à 6 chiffres.");
      return;
    }
    if (nouveauPin !== confirmationPin) {
      setErreurPin("Les deux nouveaux PIN ne correspondent pas.");
      return;
    }

    setPinEnCours(true);
    const verification = await verifierPin(ancienPin);
    if (!verification.ok) {
      setErreurPin(verification.error);
      setPinEnCours(false);
      return;
    }
    const creation = await creerPin(nouveauPin);
    if (!creation.ok) {
      setErreurPin(creation.error);
      setPinEnCours(false);
      return;
    }

    setAncienPin("");
    setNouveauPin("");
    setConfirmationPin("");
    setMessagePin("PIN modifié.");
    setPinEnCours(false);
  }

  function effacer() {
    effacerTout();
    window.location.reload();
  }

  const chiffres = (setter) => (e) => setter(e.target.value.replace(/\D/g, ""));

  return (
    <div>
      <header className="entete">
        <h1>Paramètres</h1>
        <button className="secondaire" onClick={onRetour}>
          Retour
        </button>
      </header>

      <section className="section">
        <h3>Sauvegarde</h3>
        <p className="indice">
          Le fichier exporté n'est pas chiffré : gardez-le en lieu sûr. Il ne
          contient pas votre PIN.
        </p>
        <button className="pleine-largeur" onClick={exporter}>
          Exporter mes données
        </button>
        <button
          className="secondaire pleine-largeur"
          onClick={() => champFichier.current.click()}
        >
          Importer une sauvegarde
        </button>
        <input
          ref={champFichier}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={choisirFichier}
        />
        <p className="succes">{messageSauvegarde}</p>
        <p className="erreur">{erreurSauvegarde}</p>
      </section>

      <section className="section">
        <h3>Changer le PIN</h3>
        <form className="formulaire" onSubmit={changerPin}>
          <label>
            Ancien PIN
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
              value={ancienPin}
              onChange={chiffres(setAncienPin)}
            />
          </label>
          <label>
            Nouveau PIN (4 à 6 chiffres)
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
              value={nouveauPin}
              onChange={chiffres(setNouveauPin)}
            />
          </label>
          <label>
            Confirmer le nouveau PIN
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
              value={confirmationPin}
              onChange={chiffres(setConfirmationPin)}
            />
          </label>
          <p className="succes">{messagePin}</p>
          <p className="erreur">{erreurPin}</p>
          <button type="submit" disabled={pinEnCours}>
            Modifier le PIN
          </button>
        </form>
      </section>

      <section className="section zone-danger">
        <h3>Zone dangereuse</h3>
        <p className="indice">
          Efface toutes les données de cet appareil (transactions, objectif et
          PIN). Pensez à exporter une sauvegarde avant.
        </p>
        <button
          className="danger pleine-largeur"
          onClick={() => setConfirmationEffacement(true)}
        >
          Effacer toutes les données
        </button>
      </section>

      {aImporter && (
        <ConfirmDialog
          message={`Remplacer toutes vos données actuelles par cette sauvegarde (${
            aImporter.transactions.length
          } transaction${pluriel(aImporter.transactions.length)}${
            aImporter.objectif ? " et un objectif" : ""
          }) ? L'application va se recharger et vous devrez entrer votre PIN.`}
          libelle="Remplacer"
          onConfirmer={confirmerImport}
          onAnnuler={() => setAImporter(null)}
        />
      )}

      {confirmationEffacement && (
        <ConfirmDialog
          message="Effacer toutes les données (transactions, objectif et PIN) ? Cette action est irréversible."
          libelle="Tout effacer"
          onConfirmer={effacer}
          onAnnuler={() => setConfirmationEffacement(false)}
        />
      )}
    </div>
  );
}