import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../session/useAuth";
import { slugActivite } from "../evenements";
import { decrirePlaces, tailleSalle } from "../usePlanningJPO";

// Une activité du programme. La plaque de salle à gauche permet de la repérer sur place.
// inscription = inscription de l'utilisateur à cette activité (undefined s'il n'est pas inscrit)
// inscriptionJpo = son inscription à la JPO (obligatoire avant de s'inscrire à une activité)
export default function ActivitePlanning({ evenement, inscription, inscriptionJpo, onInscrire, onAnnuler }) {
  const { estConnecte } = useAuth();
  const [erreur, setErreur] = useState("");

  // Lance l'inscription ou la désinscription, et affiche l'erreur du back si elle échoue
  async function executer(action) {
    setErreur("");
    try {
      await action();
    } catch (e) {
      setErreur(e.message);
    }
  }

  return (
    <li>
      <div className="overflow-hidden rounded-md border border-[#212684]/20 bg-white">
        <div className="flex">
          <Link
            to={`/JPO/planning-jpo/${slugActivite(evenement)}`}
            className="group flex min-w-0 flex-1 overflow-hidden transition-colors hover:border-[#212684] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3c3792]"
          >
            {/* Plaque de salle */}
            <div className="relative isolate flex w-24 shrink-0 flex-col items-center justify-center bg-[#212684] px-2 py-5 text-center text-white transition-colors group-hover:bg-[#3c3792] sm:w-36">
              <span aria-hidden="true" className="jpo-event-pattern absolute inset-0 -z-10 opacity-30" />
              <span className="text-sm text-blue-100">Salle</span>
              <span className={`max-w-full wrap-break-word font-extrabold tracking-tight ${tailleSalle(evenement.salle)}`}>
                {evenement.salle}
              </span>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 sm:text-xl">{evenement.titre}</h3>
                <p className="mt-1 text-sm text-gray-600">{decrirePlaces(evenement)}</p>
              </div>
              <span className="shrink-0 text-sm font-semibold text-[#212684] underline underline-offset-4 decoration-[#212684]/30 group-hover:decoration-[#212684]">
                Voir l’activité
              </span>
            </div>
          </Link>
        </div>

        {/* Bouton d'inscription : seulement pour un utilisateur connecté */}
        {estConnecte && (
          <div className="border-t border-slate-100 px-4 py-3 text-right">
            {erreur && <p className="mb-2 text-right text-sm text-red-700">{erreur}</p>}
            {inscription ? (
              <button
                type="button"
                onClick={() => executer(() => onAnnuler(inscription))}
                className="cursor-pointer rounded-md border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Se désinscrire
              </button>
            ) : !inscriptionJpo ? (
              <button
                type="button"
                disabled
                className="cursor-not-allowed rounded-md bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-500"
                title="Inscrivez-vous d'abord à la JPO"
              >
                Inscription JPO requise
              </button>
            ) : (
              <button
                type="button"
                onClick={() => executer(() => onInscrire(evenement))}
                className="cursor-pointer rounded-md bg-[#212684] px-4 py-2 text-sm font-semibold text-white hover:bg-[#191d65]"
              >
                S’inscrire
              </button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}
