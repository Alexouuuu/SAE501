import { useEffect, useMemo, useState } from "react";
import {
  evenementsApi,
  inscriptionsEvenementApi,
  jposApi,
} from "../../../services/api";
import Spinner from "../../../composants/animations/Spinner";
import { useConfirmation } from "../../../composants/modal/useConfirmation";

// Onglet « Mon planning » : activités où l'utilisateur est inscrit, regroupées par JPO
export default function PlanningCreation() {
  const confirmer = useConfirmation();
  const [evenements, setEvenements] = useState([]);
  const [inscriptions, setInscriptions] = useState([]);
  const [jpos, setJpos] = useState([]);
  const [selection, setSelection] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  // Relit activités, inscriptions (non annulées) et JPO
  async function charger() {
    setChargement(true);
    try {
      const [listeEvenements, listeInscriptions, listeJpos] = await Promise.all(
        [
          evenementsApi.lister(),
          inscriptionsEvenementApi.mesInscriptions(),
          jposApi.lister(),
        ],
      );
      setEvenements(listeEvenements);
      setInscriptions(
        listeInscriptions.filter(
          (item) => item.statutInscription !== "ANNULEE",
        ),
      );
      setJpos(listeJpos);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setChargement(false);
    }
  }

  // Premier chargement (protégé contre une réponse tardive)
  useEffect(() => {
    let ignore = false;
    Promise.all([
      evenementsApi.lister(),
      inscriptionsEvenementApi.mesInscriptions(),
      jposApi.lister(),
    ])
      .then(([listeEvenements, listeInscriptions, listeJpos]) => {
        if (!ignore) {
          setEvenements(listeEvenements);
          setInscriptions(
            listeInscriptions.filter(
              (item) => item.statutInscription !== "ANNULEE",
            ),
          );
          setJpos(listeJpos);
        }
      })
      .catch((e) => {
        if (!ignore) setErreur(e.message);
      })
      .finally(() => {
        if (!ignore) setChargement(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Activités où l'utilisateur est inscrit, par ordre chronologique
  const inscrits = useMemo(() => {
    const ids = new Set(inscriptions.map((item) => item.idEvenement));
    return evenements
      .filter((evenement) => ids.has(evenement.idEvenement))
      .map((evenement) => ({
        ...evenement,
        debutDate: new Date(evenement.debut),
        finDate: new Date(evenement.fin),
      }))
      .sort((a, b) => a.debutDate - b.debutDate);
  }, [evenements, inscriptions]);

  // Activités regroupées par JPO (triées par date) pour ne pas mélanger les jours
  const groupesJpo = useMemo(() => {
    const parJpo = new Map();
    inscrits.forEach((evenement) => {
      if (!parJpo.has(evenement.idJpo)) parJpo.set(evenement.idJpo, []);
      parJpo.get(evenement.idJpo).push(evenement);
    });
    return [...parJpo.entries()]
      .map(([idJpo, evenementsJpo]) => ({
        jpo: jpos.find((item) => item.idJpo === idJpo),
        evenements: evenementsJpo,
      }))
      .filter((groupe) => groupe.jpo)
      .sort(
        (a, b) =>
          new Date(`${a.jpo.date}T12:00:00`) -
          new Date(`${b.jpo.date}T12:00:00`),
      );
  }, [inscrits, jpos]);

  // Activité affichée à droite (la première par défaut)
  const selectionCourante =
    inscrits.find((item) => item.idEvenement === selection?.idEvenement) ??
    inscrits[0] ??
    null;

  // Retourne le statut lisible de l'inscription à une activité.
  function statutActivite(evenement) {
    const inscription = inscriptions.find(
      (item) => item.idEvenement === evenement.idEvenement,
    );
    if (inscription?.statutInscription === "CONFIRMEE") {
      return {
        texte: "Inscrit",
        classe: "text-green-700",
      };
    }
    if (inscription?.statutInscription === "EN_ATTENTE") {
      return {
        texte: "En attente de validation",
        classe: "text-amber-700",
      };
    }
    return null;
  }

  const statutSelection =
    selectionCourante ? statutActivite(selectionCourante) : null;

  async function desinscrire(evenement) {
    const inscription = inscriptions.find(
      (item) => item.idEvenement === evenement.idEvenement,
    );
    if (!inscription) return;
    const ok = await confirmer({
      titre: "Se désinscrire de l’activité",
      message: `Annuler votre inscription à « ${evenement.titre} » ?`,
      libelleConfirmer: "Me désinscrire",
      libelleAnnuler: "Garder mon inscription",
    });
    if (!ok) return;
    setErreur("");
    try {
      await inscriptionsEvenementApi.annuler(
        inscription.idInscriptionEvenement,
      );
      await charger();
    } catch (e) {
      setErreur(e.message);
    }

  }

  if (chargement)
    return <Spinner label="Chargement de votre planning…" />;

  if (inscrits.length === 0) {
    return (
      // flex-1 : toute la hauteur du panneau, l'encadré descend jusqu'en bas
      <section className="flex flex-1 flex-col">
        <h2 className="text-2xl font-bold text-slate-900">Mon planning</h2>
        <p className="mt-4 flex flex-1 items-center justify-center rounded-xl border-2 border-dashed border-slate-200 p-8 text-center text-slate-600">
          Vous n’êtes inscrit à aucune activité. Consultez le programme JPO pour
          choisir vos créneaux.
        </p>
      </section>
    );
  }

  return (
    <section>
      <h2 className="text-2xl font-bold text-slate-900">Mon planning</h2>

      {erreur && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-red-700">{erreur}</p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="Activités par JPO" className="space-y-5">
          {groupesJpo.map(({ jpo, evenements: evenementsJpo }) => (
            <section
              key={jpo.idJpo}
              className="rounded-xl border border-slate-200 p-3"
            >
              <h3 className="px-1 text-sm font-bold text-[#212684]">
                {jpo.titre}
              </h3>
              <p className="mt-1 px-1 text-xs text-slate-500">
                {new Date(`${jpo.date}T12:00:00`).toLocaleDateString("fr-FR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <ul className="mt-3 space-y-2">
                {evenementsJpo.map((evenement) => {
                  const statut = statutActivite(evenement);
                  return (
                    <li key={evenement.idEvenement}>
                      <button
                        type="button"
                        onClick={() => setSelection(evenement)}
                        className={`w-full cursor-pointer rounded-lg border px-3 py-2.5 text-left ${selectionCourante?.idEvenement === evenement.idEvenement ? "border-[#212684] bg-[#212684]/10" : "border-slate-200 hover:bg-slate-50"}`}
                      >
                        <span className="block text-xs font-bold text-[#212684]">
                          {evenement.debutDate.toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          -{" "}
                          {evenement.finDate.toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        <span className="mt-1 block font-semibold text-slate-900">
                          {evenement.titre}
                        </span>
                        {statut && (
                          <span
                            className={`mt-2 block text-xs font-semibold ${statut.classe}`}
                          >
                            {statut.texte}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </nav>

        {selectionCourante && (
          <article className="rounded-xl border border-slate-200 p-5 sm:p-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-[#212684]">
              {selectionCourante.type}
            </p>
            {groupesJpo.find((groupe) =>
              groupe.evenements.some(
                (evenement) =>
                  evenement.idEvenement === selectionCourante.idEvenement,
              ),
            )?.jpo && (
              <p className="mt-2 text-sm font-semibold text-slate-600">
                JPO :{" "}
                {
                  groupesJpo.find((groupe) =>
                    groupe.evenements.some(
                      (evenement) =>
                        evenement.idEvenement === selectionCourante.idEvenement,
                    ),
                  ).jpo.titre
                }
              </p>
            )}
            <h3 className="mt-2 text-2xl font-bold text-slate-900">
              {selectionCourante.titre}
            </h3>
            {statutSelection && (
              <p
                className={`mt-2 text-sm font-bold ${statutSelection.classe}`}
              >
                {statutSelection.texte}
              </p>
            )}
            <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-semibold text-slate-500">Date</dt>
                <dd className="mt-1 text-slate-900">
                  {selectionCourante.debutDate.toLocaleDateString("fr-FR", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Horaires</dt>
                <dd className="mt-1 text-slate-900">
                  {selectionCourante.debutDate.toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  -{" "}
                  {selectionCourante.finDate.toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Lieu</dt>
                <dd className="mt-1 text-slate-900">
                  {selectionCourante.salle}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Places</dt>
                <dd className="mt-1 text-slate-900">
                  {selectionCourante.capaciteMax
                    ? `${selectionCourante.nbrInscripts ?? 0}/${selectionCourante.capaciteMax} inscrits`
                    : "Places illimitées"}
                </dd>
              </div>
            </dl>
            {selectionCourante.description && (
              <p className="mt-5 leading-7 text-slate-700">
                {selectionCourante.description}
              </p>
            )}
            <button
              type="button"
              onClick={() => desinscrire(selectionCourante)}
              className="mt-6 cursor-pointer rounded-lg border border-red-200 bg-red-50 px-4 py-2 font-semibold text-red-700 transition-colors hover:border-red-700 hover:bg-red-700 hover:text-white"
            >
              Se désinscrire de cette activité
            </button>
          </article>
        )}
      </div>
    </section>
  );
}
