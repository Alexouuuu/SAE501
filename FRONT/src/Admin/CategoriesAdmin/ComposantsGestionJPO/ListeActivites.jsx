import { FaEdit, FaTrash } from "react-icons/fa";

// Liste des activités de la JPO sélectionnée.
export default function ListeActivites({ activites, onInscriptions, onModifier, onSupprimer }) {
  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
      {activites.length === 0 ? (
        <p className="p-5 text-slate-600">Aucune activité pour cette JPO.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {activites.map((activite) => (
            <div
              key={activite.idEvenement}
              className="flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <div className="min-w-0">
                <p className="font-bold text-slate-900">{activite.titre}</p>
                <p className="mt-1 text-sm text-slate-600">
                  {activite.salle} —{" "}
                  {new Date(activite.debut).toLocaleString("fr-FR", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  — {activite.nbrInscripts ?? 0}/{activite.capaciteMax || "∞"} inscrits
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onInscriptions(activite)}
                  className="cursor-pointer rounded border border-[#212684]/30 px-3 py-1.5 text-sm font-semibold text-[#212684]"
                >
                  Inscriptions
                </button>
                <button
                  type="button"
                  onClick={() => onModifier(activite)}
                  className="cursor-pointer inline-flex items-center gap-1 rounded border px-3 py-1.5 text-sm"
                >
                  <FaEdit /> Modifier
                </button>
                <button
                  type="button"
                  onClick={() => onSupprimer(activite)}
                  className="cursor-pointer inline-flex items-center gap-1 rounded border border-red-200 px-3 py-1.5 text-sm text-red-700"
                >
                  <FaTrash /> Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
