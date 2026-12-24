import Bouton from "../../../composants/boutons/Bouton";

// Boutons « Annuler » et « Créer / Enregistrer » des formulaires JPO et activité
export default function BoutonsFormulaire({ edition, envoi, onAnnuler, className = "" }) {
  return (
    // Alignés à droite, bouton principal en dernier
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
