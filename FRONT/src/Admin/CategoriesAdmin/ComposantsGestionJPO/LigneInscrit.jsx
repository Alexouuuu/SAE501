import { FaCheck, FaTrash } from "react-icons/fa";

// Une ligne de la liste de présence (JPO ou activité).
export default function LigneInscrit({
  inscription,
  utilisateur,
  className,
  onConfirmer,
  onPresence,
  onSupprimer,
}) {
  const enAttente = inscription.statutInscription === "EN_ATTENTE";
  return (
    <div className={`flex flex-wrap items-center justify-between gap-4 ${className}`}>
      <div>
        <p className="font-bold text-slate-900">
          {utilisateur
            ? `${utilisateur.prenom} ${utilisateur.nom}`
            : `Utilisateur #${inscription.idUtilisateur}`}
        </p>
        {utilisateur && <p className="text-sm text-slate-600">{utilisateur.email}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {/* L'admin valide chaque inscription faite sur le site. */}
        {enAttente ? (
          <button
            type="button"
            onClick={onConfirmer}
            className="cursor-pointer inline-flex items-center gap-1 rounded border border-green-300 px-3 py-1.5 text-sm font-semibold text-green-700"
          >
            <FaCheck /> Confirmer
          </button>
        ) : (
          <span className="text-sm font-semibold text-green-700">Confirmée</span>
        )}
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={Boolean(inscription.present)}
            onChange={(e) => onPresence(e.target.checked)}
            className="h-4 w-4 accent-[#212684]"
          />
          Présent
        </label>
        <button
          type="button"
          onClick={onSupprimer}
          className="cursor-pointer inline-flex items-center gap-1 rounded border border-red-200 px-3 py-1.5 text-sm text-red-700"
        >
          <FaTrash /> Supprimer
        </button>
      </div>
    </div>
  );
}
