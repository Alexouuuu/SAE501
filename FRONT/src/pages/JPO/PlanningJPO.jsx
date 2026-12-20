import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import BannerHead from "../../composants/miseEnPage/bannerHead";
import Loading from "../../composants/animations/loading";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaRegCalendarAlt } from "react-icons/fa";

import "./JPO.css";

import { formaterHeure, slugActivite } from "./evenements";
import { useAuth } from "../../session/useAuth";
import {
  evenementsApi,
  inscriptionsEvenementApi,
  inscriptionsJpoApi,
  jposApi,
} from "../../services/api";

import MotifsCotes from "../../composants/miseEnPage/motifsCotes";

// Regroupe les activités (déjà triées) par créneau horaire
function grouperParCreneau(evenements) {
  const creneaux = new Map();

  evenements.forEach((evenement) => {
    const cle = `${evenement.debut.getTime()}-${evenement.fin.getTime()}`;
    if (!creneaux.has(cle)) {
      creneaux.set(cle, {
        cle,
        debut: evenement.debut,
        fin: evenement.fin,
        evenements: [],
      });
    }
    creneaux.get(cle).evenements.push(evenement);
  });

  return [...creneaux.values()];
}

// capaciteMax à 0 ou absente : pas de limite (même règle que le back)
function decrirePlaces({ capaciteMax, nbrInscripts }) {
  if (!capaciteMax) return "Places illimitées";
  const restantes = capaciteMax - nbrInscripts;
  if (restantes <= 0) return "Complet";
  if (nbrInscripts === 0)
    return `${capaciteMax} ${capaciteMax === 1 ? "place" : "places"} au maximum`;
  return `${restantes} ${restantes === 1 ? "place restante" : "places restantes"} sur ${capaciteMax}`;
}

function tailleSalle(salle) {
  if (salle.length <= 4) return "text-4xl sm:text-5xl";
  if (salle.length <= 8) return "text-lg sm:text-2xl";
  return "text-xs sm:text-lg";
}

function EtatInscription({ activites }) {
  const { chargement, estConnecte } = useAuth();
  const [inscriptions, setInscriptions] = useState(null); // null = pas encore chargées

  useEffect(() => {
    if (!estConnecte) return;
    let ignore = false;
    inscriptionsEvenementApi
      .mesInscriptions()
      .then((listeEvenements) => {
        if (!ignore) {
          setInscriptions(
            listeEvenements.filter(
              (inscription) => inscription.statutInscription !== "ANNULEE",
            ),
          );
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [estConnecte]);

  if (chargement) return null;

  let message = "Connectez-vous pour vous inscrire aux activités.";
  if (estConnecte && (!inscriptions || !activites)) {
    message = "";
  } else if (estConnecte) {
    // Seulement celles de cette JPO
    const nbrInscrits = inscriptions.filter(({ idEvenement }) =>
      activites.some((activite) => activite.idEvenement === idEvenement),
    ).length;
    message =
      nbrInscrits === 0
        ? "Vous n’êtes inscrit à aucune activité."
        : `Vous êtes inscrit à ${nbrInscrits} ${nbrInscrits === 1 ? "activité" : "activités"}.`;
  }

  return (
    <div className="border-t border-white/25 pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0">
      {message && <p className="max-w-xs leading-7">{message}</p>}
      <Link
        to={estConnecte ? "/mon-espace?onglet=jpo" : "/auth"}
        className="mt-4 inline-flex min-h-11 items-center rounded-md bg-white px-5 font-semibold text-[#212684] transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        {estConnecte ? "Voir mes inscriptions" : "Se connecter"}
      </Link>
    </div>
  );
}

// la plaque de salle à gauche permet de la repérer sur place
function Activite({ evenement, jpo }) {
  const { estConnecte } = useAuth();
  const [inscriptions, setInscriptions] = useState(null);
  const [inscriptionJpo, setInscriptionJpo] = useState(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    if (!estConnecte) return;
    let ignore = false;
    Promise.all([
      inscriptionsEvenementApi.mesInscriptions(),
      inscriptionsJpoApi.mesInscriptions(),
    ])
      .then(([listeEvenements, listeJpos]) => {
        if (!ignore) {
          setInscriptions(
            listeEvenements.filter(
              (item) => item.statutInscription !== "ANNULEE",
            ),
          );
          setInscriptionJpo(
            listeJpos.find(
              (item) =>
                item.idJpo === jpo?.idJpo &&
                item.statutInscription !== "ANNULEE",
            ) ?? null,
          );
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [estConnecte, jpo]);

  const inscription = inscriptions?.find(
    (item) => item.idEvenement === evenement.idEvenement,
  );

  async function inscrire() {
    setErreur("");
    try {
      await inscriptionsEvenementApi.inscrire(evenement.idEvenement);
      const liste = await inscriptionsEvenementApi.mesInscriptions();
      setInscriptions(
        liste.filter((item) => item.statutInscription !== "ANNULEE"),
      );
    } catch (e) {
      setErreur(e.message);
    }
  }

  async function annuler() {
    if (!inscription) return;
    setErreur("");
    try {
      await inscriptionsEvenementApi.annuler(
        inscription.idInscriptionEvenement,
      );
      setInscriptions((liste) =>
        liste.filter((item) => item.idEvenement !== evenement.idEvenement),
      );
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
            <div className="relative isolate flex w-24 shrink-0 flex-col items-center justify-center bg-[#212684] px-2 py-5 text-center text-white transition-colors group-hover:bg-[#3c3792] sm:w-36">
              <span
                aria-hidden="true"
                className="jpo-event-pattern absolute inset-0 -z-10 opacity-30"
              />
              <span className="text-sm text-blue-100">Salle</span>
              <span
                className={`max-w-full wrap-break-word font-extrabold tracking-tight ${tailleSalle(evenement.salle)}`}
              >
                {evenement.salle}
              </span>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 sm:text-xl">
                  {evenement.titre}
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  {decrirePlaces(evenement)}
                </p>
              </div>
              <span className="shrink-0 text-sm font-semibold text-[#212684] underline underline-offset-4 decoration-[#212684]/30 group-hover:decoration-[#212684]">
                Voir l’activité
              </span>
            </div>
          </Link>
        </div>
        {estConnecte && (
          <div className="border-t border-slate-100 px-4 py-3 text-right">
            {erreur && (
              <p className="mb-2 text-right text-sm text-red-700">{erreur}</p>
            )}
            {inscription ? (
              <button
                type="button"
                onClick={annuler}
                className="rounded-md border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Se désinscrire
              </button>
            ) : !inscriptionJpo ? (
              <button
                type="button"
                disabled
                className="rounded-md bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-500"
                title="Inscrivez-vous d'abord à la JPO"
              >
                Inscription JPO requise
              </button>
            ) : (
              <button
                type="button"
                onClick={inscrire}
                className="rounded-md bg-[#212684] px-4 py-2 text-sm font-semibold text-white hover:bg-[#191d65]"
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

// Affiché quand aucune activité n'est encore publiée
function ProgrammeVide() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center rounded-xl border-2 border-dashed border-[#212684]/30 bg-[#212684]/5 px-6 py-12 text-center sm:px-12 sm:py-16">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#212684] text-white">
        <FaRegCalendarAlt aria-hidden="true" className="h-7 w-7" />
      </span>
      <h2 className="mt-6 text-2xl font-extrabold tracking-tight text-[#212684] sm:text-3xl">
        Le programme arrive bientôt
      </h2>
      <p className="mt-3 max-w-md leading-7 text-gray-600">
        Les activités de la JPO ne sont pas encore publiées. Revenez dans
        quelques temps pour découvrir les ateliers, démonstrations et visites
        proposés.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/MMI/formation"
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#212684] px-5 font-semibold text-white transition-colors hover:bg-[#3c3792] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3c3792]"
        >
          Découvrir la formation
        </Link>
        <Link
          to="/MMI/visite-virtuelle"
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#212684] px-5 font-semibold text-[#212684] transition-colors hover:bg-[#212684]/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3c3792]"
        >
          Visiter l’IUT en ligne
        </Link>
      </div>
    </div>
  );
}

export default function JPOPlanning() {
  const [jpos, setJpos] = useState([]);
  const [jpoSelectionnee, setJpoSelectionnee] = useState(null);
  const [activites, setActivites] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    let ignore = false;
    jposApi
      .lister()
      .then((liste) => {
        if (ignore) return;
        // Le menu suit l'ordre des dates de JPO.
        const triees = [...liste].sort(
          (a, b) =>
            new Date(`${a.date}T12:00:00`) - new Date(`${b.date}T12:00:00`),
        );
        setJpos(triees);

        const aujourdHui = new Date();
        aujourdHui.setHours(0, 0, 0, 0);
        const jposOuvertes = triees.filter((item) => item.inscriptionPossible);
        // On ouvre directement la prochaine JPO dont les inscriptions sont ouvertes.
        const prochaineJpoOuverte =
          jposOuvertes.find(
            (item) => new Date(`${item.date}T12:00:00`) >= aujourdHui,
          ) ??
          jposOuvertes[0] ??
          triees[0] ??
          null;

        setJpoSelectionnee(prochaineJpoOuverte);
      })
      .catch((e) => {
        if (!ignore) {
          setErreur(true);
          console.error("Les JPO n’ont pas pu être chargées :", e);
        }
      })
      .finally(() => {
        if (!ignore) setChargement(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!jpoSelectionnee) {
      return;
    }
    let ignore = false;
    evenementsApi
      .listerParJpo(jpoSelectionnee.idJpo)
      .then((liste) => {
        if (!ignore) {
          setActivites(
            liste
              .map((evenement) => ({
                ...evenement,
                debut: new Date(evenement.debut),
                fin: new Date(evenement.fin),
                salle: evenement.salle || "Lieu à préciser",
                idsIMG: evenement.idsIMG ?? [],
              }))
              .sort((a, b) => a.debut - b.debut),
          );
          setErreur(false);
        }
      })
      .catch((e) => {
        if (!ignore) {
          setErreur(true);
          setActivites([]);
          console.error("Les activités n’ont pas pu être chargées :", e);
        }
      })
      .finally(() => {
        if (!ignore) setChargement(false);
      });
    return () => {
      ignore = true;
    };
  }, [jpoSelectionnee]);

  const jpo = jpoSelectionnee;
  const creneaux = grouperParCreneau(activites);

  let date = "\u00a0";
  if (jpo?.date) {
    date = new Date(`${jpo.date}T12:00:00`)
      .toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
      .toUpperCase();
  }

  return (
    <section className="flex min-h-screen flex-col">
      <TitreProps titre="Programme de la JPO" />
      <BannerHead />
      <Filarial titrePage="Programme de la JPO" />

      <header className="bg-[#212684] text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 sm:py-14 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              Programme de la JPO
            </h1>
            {jpos.length > 1 && (
              <select
                value={jpo?.idJpo ?? ""}
                onChange={(e) =>
                  setJpoSelectionnee(
                    jpos.find(
                      (item) => item.idJpo === Number(e.target.value),
                    ) ?? null,
                  )
                }
                className="mt-5 rounded-md border border-white/40 bg-white px-4 py-2.5 font-semibold text-[#212684]"
                aria-label="Choisir une JPO"
              >
                {jpos.map((item) => (
                  <option key={item.idJpo} value={item.idJpo}>
                    {item.titre} — {item.date}
                  </option>
                ))}
              </select>
            )}
            <p className="mt-4 leading-7 text-blue-50">
              {jpo?.lieu ??
                "Université Gustave Eiffel, 17 rue Jablinot, 77100 Meaux"}
            </p>
            <p className="leading-7 text-blue-100">{date}</p>
          </div>
          <EtatInscription
            activites={chargement || erreur ? null : activites}
          />
        </div>
      </header>

      <div className="relative flex-1">
        <MotifsCotes />

        <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
          {chargement && <Loading />}
          {!chargement && creneaux.length === 0 && <ProgrammeVide />}

          {creneaux.map((creneau) => (
            <section
              key={creneau.cle}
              aria-labelledby={`creneau-${creneau.cle}`}
              className={
                "grid gap-5 border-t-2 border-[#212684] py-8 " +
                "first:border-t-0 first:pt-0 last:pb-0 " +
                "lg:grid-cols-[16rem_1fr] lg:gap-10"
              }
            >
              <div>
                <h2
                  id={`creneau-${creneau.cle}`}
                  className="text-2xl font-extrabold tracking-tight text-[#212684] sm:text-3xl"
                >
                  {formaterHeure(creneau.debut)} – {formaterHeure(creneau.fin)}
                </h2>
                <p className="mt-1 text-gray-600">
                  {creneau.evenements.length}{" "}
                  {creneau.evenements.length === 1 ? "activité" : "activités"}
                </p>
              </div>
              <ul className="grid gap-4">
                {creneau.evenements.map((evenement) => (
                  <Activite
                    key={evenement.idEvenement}
                    evenement={evenement}
                    jpo={jpo}
                  />
                ))}
              </ul>
            </section>
          ))}
          {/*rajouter une pagination ?*/}
        </div>
      </div>
    </section>
  );
}
