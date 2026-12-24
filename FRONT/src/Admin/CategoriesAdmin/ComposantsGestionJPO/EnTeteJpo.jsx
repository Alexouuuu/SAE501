import { FaCalendarAlt, FaEdit, FaTrash } from "react-icons/fa";
import Bouton from "../../../composants/boutons/Bouton";

// Encadré de la JPO sélectionnée : titre, date, lieu et ses boutons d'action.
export default function EnTeteJpo({ jpo, envoi, onBasculerInscription, onModifier, onSupprimer }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#212684]">
          JPO sélectionnée
        </p>
        <h3 className="mt-1 flex items-center gap-2 text-xl font-bold text-slate-900">
          <FaCalendarAlt /> {jpo.titre}
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          {jpo.date}
          {jpo.lieu ? ` - ${jpo.lieu}` : ""}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {/* Ouvrir (vert) ou fermer (rouge) les inscriptions à la JPO */}
        <Bouton
          variante={jpo.inscriptionPossible ? "danger" : "succes"}
          disabled={envoi}
          onClick={onBasculerInscription}
        >
          {jpo.inscriptionPossible ? "Fermer" : "Ouvrir"}
        </Bouton>
        <Bouton Icone={FaEdit} onClick={onModifier}>
          Modifier
        </Bouton>
        <Bouton variante="danger" Icone={FaTrash} onClick={onSupprimer}>
          Supprimer
        </Bouton>
      </div>
    </div>
  );
}
