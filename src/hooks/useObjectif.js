import { useState, useCallback } from "react";
import { chargerObjectif, sauvegarderObjectif } from "../services/storage.js";

export function useObjectif() {
  const [objectif, setObjectif] = useState(() => chargerObjectif());

  const definir = useCallback((nouvelObjectif) => {
    setObjectif(nouvelObjectif);
    sauvegarderObjectif(nouvelObjectif);
  }, []);

  const supprimer = useCallback(() => {
    setObjectif(null);
    sauvegarderObjectif(null);
  }, []);

  return { objectif, definir, supprimer };
}