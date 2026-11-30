import { useState } from "react";
import { MOYENS } from "../utils/libelles.js";
import { formatHTG, gourdesToCentimes } from "../utils/money.js";
import { soldePourMoyen, comparerSoldes } from "../utils/rapprochement.js";

function nomMoyen(moyen) {
  return moyen === "tous" ? "tous les moyens" : MOYENS[moyen];
}

export default function Rapprochement({
  transactions,
  dernier,
  onAjuster,
  onEnregistrer,
  onRetour,
}) {
  const [moyen, setMoyen] = useState("tous");
  const [soldeReel, setSoldeReel] = useState("");
  const [resultat, setResultat] = useState(null);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");

  function verifier(e) {
    e.preventDefault();
    setErreur("");
    setMessage("");

    const centimes = gourdesToCentimes(soldeReel);
    if (!Number.isFinite(centimes) || centimes < 0) {
      setErreur("Entrez le solde réel (0 ou plus).");
      return;
    }

    const soldeApp = soldePourMoyen(transactions, moyen);
    const comparaison = comparerSoldes(soldeApp, centimes);
    setResultat({ ...comparaison, moyen, soldeApp, soldeReel: centimes });
    onEnregistrer({
      date: new Date().toISOString(),
      moyen,
      soldeReel: centimes,
      ecart: comparaison.ecart,
    });
  }

  function ajuster() {
    setErreur("");
    const montant = Math.abs(resultat.ecart);
    const type = resultat.ecart > 0 ? "depot" : "retrait";
    const reponse = onAjuster({ type, montant, moyen: resultat.moyen });

    if (!reponse.ok) {
      setErreur(reponse.error);
      return;
    }

    setResultat({
      ...resultat,
      statut: "ok",
      ecart: 0,
      soldeApp: resultat.soldeReel,
    });
    onEnregistrer({
      date: new Date().toISOString(),
      moyen: resultat.moyen,
      soldeReel: resultat.soldeReel,
      ecart: 0,
    });
    setMessage("Ajustement enregistré. Les deux soldes sont maintenant identiques.");
  }

  return (
    <div>
      <header className="entete">
        <h1>Vérification</h1>
        <button className="secondaire" onClick={onRetour}>
          Retour
        </button>
      </header>

      <p className="indice">
        Comparez le solde de BANK PAM avec le solde réel que vous voyez dans
        MonCash, NatCash ou votre banque.
      </p>

      {dernier && (
        <p className="indice">
          Dernière vérification : {new Date(dernier.date).toLocaleDateString("fr-FR")} (
          {nomMoyen(dernier.moyen)}) ·{" "}
          {dernier.ecart === 0
            ? "aucun écart"
            : `écart de ${formatHTG(Math.abs(dernier.ecart))}`}
        </p>
      )}

      <form className="formulaire" onSubmit={verifier}>
        <label>
          Compte à vérifier
          <select
            value={moyen}
            onChange={(e) => {
              setMoyen(e.target.value);
              setResultat(null);
              setMessage("");
            }}
          >
            <option value="tous">Total (tous les moyens)</option>
            {Object.entries(MOYENS).map(([cle, libelle]) => (
              <option key={cle} value={cle}>
                {libelle}
              </option>
            ))}
          </select>
        </label>

        <label>
          Solde réel (HTG)
          <input
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={soldeReel}
            onChange={(e) => setSoldeReel(e.target.value)}
          />
        </label>

        <p className="erreur">{erreur}</p>
        <button type="submit">Comparer</button>
      </form>

      {resultat && (
        <div
          className={`resultat ${
            resultat.statut === "ok" ? "resultat-ok" : "resultat-ecart"
          }`}
        >
          <p>
            <strong>BANK PAM</strong> ({nomMoyen(resultat.moyen)}) :{" "}
            {formatHTG(resultat.soldeApp)}
          </p>
          <p>
            <strong>Solde réel</strong> : {formatHTG(resultat.soldeReel)}
          </p>

          {resultat.statut === "ok" && (
            <p className="resultat-titre">
              Tout est correct : les deux soldes sont identiques.
            </p>
          )}

          {resultat.statut === "reel_superieur" && (
            <>
              <p className="resultat-titre">
                Le solde réel est plus élevé de {formatHTG(resultat.ecart)}.
              </p>
              <p className="indice">
                Il manque probablement un dépôt dans BANK PAM. Vérifiez d'abord
                votre historique.
              </p>
              {resultat.moyen !== "tous" ? (
                <button className="pleine-largeur" onClick={ajuster}>
                  Enregistrer un dépôt de {formatHTG(resultat.ecart)}
                </button>
              ) : (
                <p className="indice">
                  Choisissez un compte précis (MonCash, NatCash...) pour
                  enregistrer l'ajustement automatiquement.
                </p>
              )}
            </>
          )}

          {resultat.statut === "reel_inferieur" && (
            <>
              <p className="resultat-titre">
                Le solde réel est plus bas de {formatHTG(Math.abs(resultat.ecart))}.
              </p>
              <p className="indice">
                Il manque probablement un retrait ou des frais de transfert dans
                BANK PAM. Vérifiez d'abord votre historique.
              </p>
              {resultat.moyen !== "tous" ? (
                <button className="pleine-largeur" onClick={ajuster}>
                  Enregistrer un retrait de {formatHTG(Math.abs(resultat.ecart))}
                </button>
              ) : (
                <p className="indice">
                  Choisissez un compte précis (MonCash, NatCash...) pour
                  enregistrer l'ajustement automatiquement.
                </p>
              )}
            </>
          )}
        </div>
      )}

      {message && <p className="succes">{message}</p>}
    </div>
  );
}