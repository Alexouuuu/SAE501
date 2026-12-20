import { FaCalendarAlt, FaEdit, FaTrash } from "react-icons/fa";

// Encadré de la JPO sélectionnée : titre, date, lieu et ses boutons d'action.
export default function EnTeteJpo({ jpo, envoi, onBasculerInscription, onModifier, onSupprimer }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 p-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#212684]">
          JPO sélectionnée
        </p>
        <h3 className="mt-1 flex items-center gap-2 text-xl font-bold text-slate-900">
          <FaCalendarAlt /> {jpo.titre}
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          {jpo.date}
          {jpo.lieu ? ` — ${jpo.lieu}` : ""}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={envoi}
          onClick={onBasculerInscription}
          className={
            "cursor-pointer disabled:cursor-not-allowed rounded-lg border px-3 py-2 text-sm font-semibold " +
            (jpo.inscriptionPossible
              ? "border-amber-300 text-amber-800"
              : "border-green-300 text-green-700")
          }
        >
          {jpo.inscriptionPossible ? "Fermer" : "Ouvrir"}
        </button>
        <button
          type="button"
          onClick={onModifier}
          className="cursor-pointer inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm"
        >
          <FaEdit /> Modifier
        </button>
        <button
          type="button"
          onClick={onSupprimer}
          className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700"
        >
          <FaTrash /> Supprimer
        </button>
      </div>
    </div>
  );
}
