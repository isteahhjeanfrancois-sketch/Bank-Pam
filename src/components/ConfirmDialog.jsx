// RG6 : toute suppression demande une confirmation.
export default function ConfirmDialog({
  message,
  libelle = "Supprimer",
  onConfirmer,
  onAnnuler,
}) {
  return (
    <div className="fond-dialogue" onClick={onAnnuler}>
      <div
        className="dialogue"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <p>{message}</p>
        <div className="actions">
          <button className="secondaire" onClick={onAnnuler}>
            Annuler
          </button>
          <button className="danger" onClick={onConfirmer}>
            {libelle}
          </button>
        </div>
      </div>
    </div>
  );
}