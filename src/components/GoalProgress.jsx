import { formatHTG } from "../utils/money.js";
import { calculerProgression } from "../utils/objectif.js";

function messageDelai(p) {
  if (p.jours > 0) {
    return `${p.jours} jour${p.jours > 1 ? "s" : ""} restant${p.jours > 1 ? "s" : ""}`;
  }
  if (p.jours === 0) return "échéance aujourd'hui";
  return "échéance dépassée";
}

export default function GoalProgress({ solde, objectif, onOuvrir }) {
  if (!objectif) {
    return (
      <button className="secondaire pleine-largeur" onClick={onOuvrir}>
        Définir un objectif d'épargne
      </button>
    );
  }

  const p = calculerProgression(solde, objectif);
  const dateAffichee = new Date(`${objectif.dateCible}T12:00:00`).toLocaleDateString("fr-FR");

  return (
    <div className="carte-objectif">
      <div className="objectif-titre">
        <strong>{objectif.nom}</strong>
        <button className="mini" onClick={onOuvrir}>
          Modifier
        </button>
      </div>

      <div
        className="barre"
        role="progressbar"
        aria-valuenow={p.pourcentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`barre-remplie${p.atteint ? " atteint" : ""}`}
          style={{ width: `${p.pourcentage}%` }}
        />
      </div>

      <p className="objectif-detail">
        {formatHTG(solde)} sur {formatHTG(objectif.montantCible)} ({p.pourcentage} %)
      </p>

      {p.atteint ? (
        <p className="objectif-ok">Objectif atteint, bravo !</p>
      ) : (
        <>
          <p className="indice">
            Reste : {formatHTG(p.reste)} · {messageDelai(p)} (échéance {dateAffichee})
          </p>
          {p.parMois > 0 && (
            <p className="indice">
              À mettre de côté : environ {formatHTG(p.parMois)} par mois
            </p>
          )}
        </>
      )}
    </div>
  );
}