import { useState } from "react";
import { FaEdit, FaTrash, FaUsers } from "react-icons/fa";
import Pagination from "../../../composants/listes/pagination";
import Bouton from "../../../composants/boutons/Bouton";

const ACTIVITES_PAR_PAGE = 5;

// "30 janv. à 09:00" (heure de Paris), sans la virgule de toLocaleString
function dateHeure(instant) {
  const date = new Date(instant);
  const options = { timeZone: "Europe/Paris" };
  const jour = date.toLocaleDateString("fr-FR", { ...options, day: "numeric", month: "short" });
  const heure = date.toLocaleTimeString("fr-FR", { ...options, hour: "2-digit", minute: "2-digit" });
  return `${jour} à ${heure}`;
}

// Liste des activités de la JPO sélectionnée.
export default function ListeActivites({ activites, onInscriptions, onModifier, onSupprimer }) {
  const [page, setPage] = useState(1);

  const totalPages = Math.ceil(activites.length / ACTIVITES_PAR_PAGE);

  // Jamais au-delà de la dernière page (ex. après une suppression)
  const pageCourante = Math.min(page, Math.max(totalPages, 1));

  const activitesPage = activites.slice(
    (pageCourante - 1) * ACTIVITES_PAR_PAGE,
    pageCourante * ACTIVITES_PAR_PAGE,
  );

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
      {activites.length === 0 ? (
        <p className="p-5 text-slate-600">Aucune activité pour cette JPO.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {activitesPage.map((activite) => (
            <div
              key={activite.idEvenement}
              className="flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <div className="min-w-0">
                <p className="font-bold text-slate-900">{activite.titre}</p>
                <p className="mt-1 text-sm text-slate-600">
                  {activite.salle} - {dateHeure(activite.debut)} - {activite.nbrInscripts ?? 0}/
                  {activite.capaciteMax || "∞"} inscrits
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Bouton variante="succes" Icone={FaUsers} onClick={() => onInscriptions(activite)}>
                  Inscriptions
                </Bouton>
                <Bouton Icone={FaEdit} onClick={() => onModifier(activite)}>
                  Modifier
                </Bouton>
                <Bouton variante="danger" Icone={FaTrash} onClick={() => onSupprimer(activite)}>
                  Supprimer
                </Bouton>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination
        page={pageCourante}
        totalPages={totalPages}
        onChange={setPage}
        className="border-t border-slate-100 p-4"
      />
    </div>
  );
}
