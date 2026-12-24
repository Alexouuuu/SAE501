import { FaCheck, FaTrash } from "react-icons/fa";
import Bouton from "../../../composants/boutons/Bouton";

// Une ligne de la liste de présence (JPO ou activité)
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
        {/* Case « Présent » en premier, séparée du statut par une barre verticale */}
        <label className="inline-flex cursor-pointer items-center gap-2 border-r border-slate-200 pr-3 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={Boolean(inscription.present)}
            onChange={(e) => onPresence(e.target.checked)}
            className="h-4 w-4 cursor-pointer accent-[#212684]"
          />
          Présent
        </label>

        {/* L'admin valide chaque inscription faite sur le site */}
        {enAttente ? (
          <Bouton variante="succes" Icone={FaCheck} onClick={onConfirmer}>
            Accepter
          </Bouton>
        ) : (
          <span className="text-sm font-semibold text-green-700">Inscription confirmée</span>
        )}
        <Bouton variante="danger" Icone={FaTrash} onClick={onSupprimer}>
          Supprimer
        </Bouton>
      </div>
    </div>
  );
}
