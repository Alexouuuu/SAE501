import { useState } from "react";
import { Link } from "react-router-dom";
import { FaLock } from "react-icons/fa";
import { useAuth } from "../../../session/useAuth";
import { useConfirmation } from "../../../composants/modal/useConfirmation";
import { decrirePlaces, slugActivite } from "../evenements";
import { tailleSalle } from "../usePlanningJPO";

// Une activité du programme, avec sa plaque de salle à gauche.
// inscription : celle de l'utilisateur à l'activité (undefined sinon)
// inscriptionJpo : son inscription à la JPO, requise pour s'inscrire à une activité
export default function ActivitePlanning({ evenement, inscription, inscriptionJpo, onInscrire, onAnnuler }) {
  const { estConnecte } = useAuth();
  const confirmer = useConfirmation();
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

  // Désinscription après confirmation dans le modal
  async function desinscrire() {
    const ok = await confirmer({
      titre: "Se désinscrire de l’activité",
      message: `Annuler votre inscription à « ${evenement.titre} » ?`,
      libelleConfirmer: "Me désinscrire",
      libelleAnnuler: "Garder mon inscription",
    });
    if (ok) executer(() => onAnnuler(inscription));
  }

  return (
    <li>
      {/* Carte : plaque de salle | infos | action (action en dessous sur mobile).
          Bordure bleu MMI si l'utilisateur est inscrit. */}
      <div
        className={`flex flex-col overflow-hidden rounded-md border bg-white sm:flex-row ${
          inscription ? "border-mmi-bleu" : "border-[#212684]/20"
        }`}
      >
        <Link
          to={`/JPO/planning-jpo/${slugActivite(evenement)}`}
          className="group flex min-w-0 flex-1 overflow-hidden transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3c3792]"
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

        {/* Colonne d'action, pour un utilisateur connecté */}
        {estConnecte && (
          <div className="flex flex-col justify-center gap-2 border-t border-slate-100 px-4 py-3 sm:w-52 sm:shrink-0 sm:border-l sm:border-t-0 sm:px-5">
            {inscription ? (
              // Déjà inscrit (bordure bleue) : seulement la désinscription
              <button
                type="button"
                onClick={desinscrire}
                className="cursor-pointer rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:border-red-700 hover:bg-red-700 hover:text-white"
              >
                Se désinscrire
              </button>
            ) : !inscriptionJpo ? (
              // Pas inscrit à la JPO : simple message, pas de faux bouton grisé
              <p className="flex items-center justify-center gap-2 text-center text-sm font-medium text-slate-500">
                <FaLock aria-hidden="true" className="shrink-0" />
                Inscrivez-vous d’abord à la JPO
              </p>
            ) : (
              <button
                type="button"
                onClick={() => executer(() => onInscrire(evenement))}
                className="cursor-pointer rounded-md bg-mmi-vert px-4 py-2.5 text-sm font-bold text-white transition hover:bg-mmi-vert-clair"
              >
                S’inscrire
              </button>
            )}

            {erreur && (
              <p className="text-center text-sm text-red-700" role="alert">
                {erreur}
              </p>
            )}
          </div>
        )}
      </div>
    </li>
  );
}
