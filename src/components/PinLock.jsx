import { useState, useEffect } from "react";
import {
  pinEstDefini,
  creerPin,
  verifierPin,
  tempsBlocageRestant,
} from "../services/security.js";

function formaterAttente(ms) {
  const secondes = Math.ceil(ms / 1000);
  const minutes = Math.floor(secondes / 60);
  return `${minutes}:${String(secondes % 60).padStart(2, "0")}`;
}

export default function PinLock({ onDeverrouille }) {
  const [modeCreation] = useState(() => !pinEstDefini());
  const [pin, setPin] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [erreur, setErreur] = useState("");
  const [attenteMs, setAttenteMs] = useState(() => tempsBlocageRestant());
  const [enCours, setEnCours] = useState(false);

  const bloque = attenteMs > 0;

  // Compte à rebours pendant le blocage (RG5).
  useEffect(() => {
    if (!bloque) return;
    const minuteur = setInterval(() => {
      const reste = tempsBlocageRestant();
      setAttenteMs(reste);
      if (reste <= 0) setErreur("");
    }, 1000);
    return () => clearInterval(minuteur);
  }, [bloque]);

  async function soumettre(e) {
    e.preventDefault();
    if (enCours || bloque) return;
    setEnCours(true);
    setErreur("");

    if (modeCreation) {
      if (pin !== confirmation) {
        setErreur("Les deux PIN ne correspondent pas.");
        setEnCours(false);
        return;
      }
      const resultat = await creerPin(pin);
      if (resultat.ok) {
        onDeverrouille();
        return;
      }
      setErreur(resultat.error);
    } else {
      const resultat = await verifierPin(pin);
      if (resultat.ok) {
        onDeverrouille();
        return;
      }
      setErreur(resultat.error);
      setAttenteMs(tempsBlocageRestant());
      setPin("");
    }
    setEnCours(false);
  }

  return (
    <form className="pin-lock" onSubmit={soumettre}>
      <h1>BANK PAM</h1>
      <p>
        {modeCreation
          ? "Créez votre code PIN (4 à 6 chiffres)"
          : "Entrez votre code PIN"}
      </p>

      <input
        type="password"
        inputMode="numeric"
        autoComplete="off"
        maxLength={6}
        autoFocus
        placeholder="PIN"
        value={pin}
        disabled={bloque}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
      />

      {modeCreation && (
        <input
          type="password"
          inputMode="numeric"
          autoComplete="off"
          maxLength={6}
          placeholder="Confirmer le PIN"
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value.replace(/\D/g, ""))}
        />
      )}

      <p className="pin-erreur">
        {bloque
          ? `Accès bloqué. Réessayez dans ${formaterAttente(attenteMs)}`
          : erreur}
      </p>

      <button type="submit" disabled={bloque || enCours}>
        {modeCreation ? "Créer le PIN" : "Déverrouiller"}
      </button>
    </form>
  );
}