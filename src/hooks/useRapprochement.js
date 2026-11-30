import { useState, useCallback } from "react";
import {
  chargerRapprochement,
  sauvegarderRapprochement,
} from "../services/storage.js";

export function useRapprochement() {
  const [dernier, setDernier] = useState(() => chargerRapprochement());

  const enregistrer = useCallback((rapprochement) => {
    setDernier(rapprochement);
    sauvegarderRapprochement(rapprochement);
  }, []);

  return { dernier, enregistrer };
}