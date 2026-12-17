import TitreProps from "../../composants/titreProps";
import Filarial from "../../composants/filArial";
import BannerHead from "../../composants/bannerHead";
import Loading from "../../composants/loading";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaRegCalendarAlt } from "react-icons/fa";

import "./JPO.css";

import { formaterHeure, slugActivite } from "./evenements";
import useActivites from "./useActivites";

import { useAuth } from "../../session/useAuth";
import { useJpo } from "../../session/useJpo";
import { inscriptionsEvenementApi } from "../../services/api";

import MotifsCotes from "../../composants/motifsCotes";

// Regroupe les activités (déjà triées) par créneau horaire
function grouperParCreneau(evenements) {
    const creneaux = new Map();

    evenements.forEach((evenement) => {
        const cle = `${evenement.debut.getTime()}-${evenement.fin.getTime()}`;
        if (!creneaux.has(cle)) {
            creneaux.set(cle, { cle, debut: evenement.debut, fin: evenement.fin, evenements: [] });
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
    if (nbrInscripts === 0) return `${capaciteMax} ${capaciteMax === 1 ? "place" : "places"} au maximum`;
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
        inscriptionsEvenementApi.mesInscriptions()
            .then((liste) => {
                if (!ignore) setInscriptions(liste.filter((inscription) => inscription.statutInscription !== "ANNULEE"));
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
            activites.some((activite) => activite.idEvenement === idEvenement)
        ).length;
        message = nbrInscrits === 0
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
function Activite({ evenement }) {
    return (
        <li>
            <Link
                to={`/JPO/planning-jpo/${slugActivite(evenement)}`}
                className="group flex overflow-hidden rounded-md border border-[#212684]/20 bg-white transition-colors hover:border-[#212684] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3c3792]"
            >
                <div className="relative isolate flex w-24 shrink-0 flex-col items-center justify-center bg-[#212684] px-2 py-5 text-center text-white transition-colors group-hover:bg-[#3c3792] sm:w-36">
                    <span aria-hidden="true" className="jpo-event-pattern absolute inset-0 -z-10 opacity-30" />
                    <span className="text-sm text-blue-100">Salle</span>
                    <span className={`max-w-full wrap-break-word font-extrabold tracking-tight ${tailleSalle(evenement.salle)}`}>{evenement.salle}</span>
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
                Les activités de la JPO ne sont pas encore publiées. Revenez dans quelques temps pour découvrir les ateliers, démonstrations et visites proposés.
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
    const { jpo } = useJpo();
    const { activites, chargement, erreur } = useActivites();
    const creneaux = grouperParCreneau(activites);

    // Tant qu'aucune JPO n'est créée dans le back, on garde la date prévue
    let date = chargement || erreur ? "\u00a0" : "30 JANVIER 2027";
    if (jpo) date = jpo.dateJpo.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }).toUpperCase();

    return (
        <section className="flex min-h-screen flex-col">
            <TitreProps titre="Programme de la JPO" />
            <BannerHead />
            <Filarial titrePage="Programme de la JPO" />

            <header className="bg-[#212684] text-white">
                <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 sm:py-14 md:grid-cols-[1fr_auto] md:items-center">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Programme de la JPO</h1>
                        <p className="mt-4 leading-7 text-blue-50">
                            Université Gustave Eiffel, 17 rue Jablinot, 77100 Meaux
                        </p>
                        <p className="leading-7 text-blue-100">
                            {date}
                        </p>
                    </div>
                    <EtatInscription activites={chargement || erreur ? null : activites} />
                </div>
            </header>


            <div className="relative flex-1">

                <MotifsCotes />

                <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
                    {chargement && <Loading />}
                    {erreur && (
                        <p className="rounded-md bg-red-50 px-4 py-3 text-red-700" role="alert">
                            Le programme n’a pas pu être chargé. Merci de réessayer dans quelques instants.
                        </p>
                    )}
                    {!chargement && !erreur && creneaux.length === 0 && <ProgrammeVide />}

                    {creneaux.map((creneau) => (
                        <section
                            key={creneau.cle}
                            aria-labelledby={`creneau-${creneau.cle}`}
                            className="grid gap-5 border-t-2 border-[#212684] py-8 first:border-t-0 first:pt-0 last:pb-0 lg:grid-cols-[16rem_1fr] lg:gap-10"
                        >
                            <div>
                                <h2 id={`creneau-${creneau.cle}`} className="text-2xl font-extrabold tracking-tight text-[#212684] sm:text-3xl">
                                    {formaterHeure(creneau.debut)} – {formaterHeure(creneau.fin)}
                                </h2>
                                <p className="mt-1 text-gray-600">
                                    {creneau.evenements.length} {creneau.evenements.length === 1 ? "activité" : "activités"}
                                </p>
                            </div>
                            <ul className="grid gap-4">
                                {creneau.evenements.map((evenement) => (
                                    <Activite key={evenement.idEvenement} evenement={evenement} />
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
