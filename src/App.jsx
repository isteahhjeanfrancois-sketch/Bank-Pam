import { useState } from "react";
import PinLock from "./components/PinLock.jsx";
import TransactionForm from "./components/TransactionForm.jsx";
import Home from "./pages/Home.jsx";
import History from "./pages/History.jsx";
import Goal from "./pages/Goal.jsx";
import Settings from "./pages/Settings.jsx";
import Rapprochement from "./pages/Rapprochement.jsx";
import NewTransaction from "./pages/NewTransaction.jsx";
import { useTransactions } from "./hooks/useTransactions.js";
import { useObjectif } from "./hooks/useObjectif.js";
import { useRapprochement } from "./hooks/useRapprochement.js";

function Application({ onVerrouiller }) {
  const { transactions, solde, ajouter, modifier, supprimer } = useTransactions();
  const { objectif, definir, supprimer: supprimerObjectif } = useObjectif();
  const { dernier, enregistrer } = useRapprochement();
  // ecran : { page: "accueil" | "nouvelle" | "historique" | "edition" | "objectif" | "parametres" | "rapprochement", ... }
  const [ecran, setEcran] = useState({ page: "accueil" });

  const versAccueil = () => setEcran({ page: "accueil" });
  const versHistorique = () => setEcran({ page: "historique" });

  if (ecran.page === "nouvelle") {
    return (
      <NewTransaction
        type={ecran.type}
        solde={solde}
        onAjouter={ajouter}
        onRetour={versAccueil}
      />
    );
  }

  if (ecran.page === "edition") {
    const t = ecran.transaction;
    return (
      <TransactionForm
        type={t.type}
        solde={solde}
        transaction={t}
        onSoumettre={(donnees) => {
          const resultat = modifier(t.id, {
            montant: donnees.montant,
            moyen: donnees.moyen,
            note: donnees.note,
            date: donnees.date,
          });
          if (resultat.ok) versHistorique();
          return resultat;
        }}
        onAnnuler={versHistorique}
      />
    );
  }

  if (ecran.page === "historique") {
    return (
      <History
        transactions={transactions}
        onModifier={(t) => setEcran({ page: "edition", transaction: t })}
        onSupprimer={supprimer}
        onRetour={versAccueil}
      />
    );
  }

  if (ecran.page === "objectif") {
    return (
      <Goal
        objectif={objectif}
        onEnregistrer={definir}
        onSupprimer={supprimerObjectif}
        onRetour={versAccueil}
      />
    );
  }

  if (ecran.page === "parametres") {
    return (
      <Settings
        transactions={transactions}
        objectif={objectif}
        onRetour={versAccueil}
      />
    );
  }

  if (ecran.page === "rapprochement") {
    return (
      <Rapprochement
        transactions={transactions}
        dernier={dernier}
        onAjuster={(donnees) =>
          ajouter({ ...donnees, note: "Ajustement (rapprochement)" })
        }
        onEnregistrer={enregistrer}
        onRetour={versAccueil}
      />
    );
  }

  return (
    <Home
      solde={solde}
      transactions={transactions}
      objectif={objectif}
      dernierRapprochement={dernier}
      onNouvelle={(type) => setEcran({ page: "nouvelle", type })}
      onHistorique={versHistorique}
      onObjectif={() => setEcran({ page: "objectif" })}
      onRapprochement={() => setEcran({ page: "rapprochement" })}
      onParametres={() => setEcran({ page: "parametres" })}
      onVerrouiller={onVerrouiller}
    />
  );
}

export default function App() {
  const [deverrouille, setDeverrouille] = useState(false);

  if (!deverrouille) {
    return <PinLock onDeverrouille={() => setDeverrouille(true)} />;
  }
  return <Application onVerrouiller={() => setDeverrouille(false)} />;
}