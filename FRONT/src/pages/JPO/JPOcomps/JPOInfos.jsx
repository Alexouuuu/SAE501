import { Link } from "react-router-dom";
import { FaLocationArrow, FaLock } from "react-icons/fa";
import "../JPO.css";

import { useAuth } from "../../../session/useAuth";
import { useJpo } from "../../../session/useJpo";

const IsInscrit = false; // à brancher sur les inscriptions JPO de l'utilisateur

export default function JPOInfos() {
    // La JPO en cours vient du back (JpoProvider) ; valeurs par défaut s'il n'y en a pas encore
    const { jpo, chargement, inscriptionsOuvertes } = useJpo();
    const { estConnecte } = useAuth();
    const titre = jpo?.titre ?? "Journée Portes Ouvertes MMI";
    const date = jpo
        ? jpo.dateJpo.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }).toUpperCase()
        : "À venir";
    const annee = jpo ? jpo.dateJpo.getFullYear() : "—";

    return (
        <section className="pb-35 jpo-infos-section overflow-hidden px-5 py-12 text-[#2f2a85] sm:px-8 lg:px-12">
            <div className="mx-auto max-w-7xl">
                <div className="py-4">
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#2f2a85]/75">
                        Informations pratiques
                    </p>
                    <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#2f2a85] sm:text-4xl">
                        {titre}
                    </h2>
                    <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:flex lg:justify-between">
                        {/*inscription / etat*/}
                        <div>
                            <dt className="text-md font-bold uppercase tracking-wider text-[#2f2a85]/70">
                                Inscription
                            </dt>
                            <dd className="mt-2 font-semibold text-[#2f2a85]">
                                {chargement ? (
                                    "…"
                                ) : !inscriptionsOuvertes ? (
                                    <span className="inline-flex items-center gap-2 rounded-full bg-red-700 px-3 py-1 text-sm font-bold text-white">
                                        <FaLock aria-hidden="true" />
                                        Fermées
                                    </span>
                                ) : IsInscrit === false && !estConnecte ? (
                                    <Link
                                        to="/auth?mode=inscription"
                                        className="group inline-flex w-auto items-center justify-center gap-2 bg-[#00936e] px-3 py-3 my-3 text-center text-sm font-semibold text-white transition hover:bg-[#92c56e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white "
                                    >
                                        S’inscrire à la JPO
                                        <FaLocationArrow
                                            aria-hidden="true"
                                            className="mt-1 transition-transform duration-300 group-hover:rotate-45"
                                        />
                                    </Link>
                                ) : (
                                    "Ouverte"
                                )}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-md font-bold uppercase tracking-wider text-[#2f2a85]/70">
                                Année
                            </dt>
                            <dd className="mt-2 font-semibold text-[#2f2a85]">{annee}</dd>
                        </div>
                        <div>
                            <dt className="text-md font-bold uppercase tracking-wider text-[#2f2a85]/70">
                                Date
                            </dt>
                            <dd className="mt-2 font-semibold text-[#2f2a85]">{date}</dd>
                        </div>
                        <div>
                            <dt className="text-md font-bold uppercase tracking-wider text-[#2f2a85]/70">
                                Adresse
                            </dt>
                            <dd className="mt-2 font-semibold leading-6 text-[#2f2a85]">
                                Université Gustave Eiffel
                                <br />
                                17 rue Jablinot, 77100 Meaux
                            </dd>
                        </div>
                    </dl>
                </div>
            </div>
        </section>
    );
}

















