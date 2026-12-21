import Bouton from "./Bouton";

// Boutons « Annuler » et « Créer / Enregistrer » en bas des formulaires JPO et activité.
export default function BoutonsFormulaire({ edition, envoi, onAnnuler, className = "" }) {
  return (
    // justify-end : boutons alignés à droite, le bouton principal tout à droite
    <div className={`flex justify-end gap-3 ${className}`.trim()}>
      <Bouton variante="neutre" onClick={onAnnuler}>
        Annuler
      </Bouton>
      <Bouton variante="principal" type="submit" disabled={envoi}>
        {edition ? "Enregistrer" : "Créer"}
      </Bouton>
    </div>
  );
}
