import { useState } from "react";
import { Link } from "react-router-dom";
import { FaCheck, FaLocationArrow, FaLock } from "react-icons/fa";
import "../JPO.css";

import { useAuth } from "../../../session/useAuth";
import { useJpo } from "../../../session/useJpo";

// Grand bouton vert d'inscription (à droite du bloc)
const BOUTON_INSCRIPTION =
    "group inline-flex w-auto cursor-pointer items-center justify-center gap-3 bg-[#00936e] px-8 py-4 text-center text-lg font-bold text-white transition hover:bg-[#92c56e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60";

// Informations pratiques de la JPO en cours, avec le bouton d'inscription
export default function JPOInfos() {
    const { jpo, chargement, inscriptionsOuvertes, inscriptionJpo, inscrireJpo } = useJpo();
    const { estConnecte } = useAuth();
    const [envoi, setEnvoi] = useState(false);
    const [erreur, setErreur] = useState("");

    async function inscrire() {
        setEnvoi(true);
        setErreur("");
        try {
            await inscrireJpo(jpo.idJpo);
        } catch (e) {
            setErreur(e.message);
        } finally {
            setEnvoi(false);
        }
    }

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

                    {/* Grand écran : les 3 infos à gauche, l'inscription à droite */}
                    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-10">
                        {/* Infos pratiques, séparées par des barres verticales sur grand écran */}
                        <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-3 lg:gap-x-0">
                            <div>
                                <dt className="text-md font-bold uppercase tracking-wider text-[#2f2a85]/70">
                                    Année
                                </dt>
                                <dd className="mt-2 font-semibold text-[#2f2a85]">{annee}</dd>
                            </div>
                            <div className="lg:border-l lg:border-[#2f2a85]/20 lg:pl-10">
                                <dt className="text-md font-bold uppercase tracking-wider text-[#2f2a85]/70">
                                    Date
                                </dt>
                                <dd className="mt-2 font-semibold text-[#2f2a85]">{date}</dd>
                            </div>
                            <div className="lg:border-l lg:border-[#2f2a85]/20 lg:pl-10">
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

                        {/* Inscription après une barre verticale (horizontale au-dessus sur mobile) */}
                        <div className="border-t border-[#2f2a85]/20 pt-6 lg:flex lg:items-center lg:self-stretch lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                            {chargement ? (
                                <p className="font-semibold">…</p>
                            ) : !inscriptionsOuvertes ? (
                                // L'admin n'a pas ouvert les inscriptions
                                <span className="inline-flex items-center gap-2 rounded-full bg-red-700 px-4 py-2 font-bold text-white">
                                    <FaLock aria-hidden="true" />
                                    Inscriptions fermées
                                </span>
                            ) : (
                                <div className="flex flex-col items-start gap-3">
                                    {inscriptionJpo ? (
                                        // Le statut indique si l'inscription attend encore la validation.
                                        <span
                                            className={
                                                inscriptionJpo.statutInscription === "CONFIRMEE"
                                                    ? "inline-flex items-center gap-2 text-lg font-bold text-[#00936e]"
                                                    : "inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-base font-bold text-amber-800"
                                            }
                                        >
                                            {inscriptionJpo.statutInscription === "CONFIRMEE" ? (
                                                <>
                                                    <FaCheck aria-hidden="true" />
                                                    Vous êtes inscrit à cette JPO
                                                </>
                                            ) : (
                                                "En attente de validation"
                                            )}
                                        </span>
                                    ) : estConnecte ? (
                                        // Connecté mais pas inscrit : inscription directe
                                        <button type="button" onClick={inscrire} disabled={envoi} className={BOUTON_INSCRIPTION}>
                                            {envoi ? "Inscription…" : "S’inscrire à la JPO"}
                                            <FaLocationArrow
                                                aria-hidden="true"
                                                className="transition-transform duration-300 group-hover:rotate-45"
                                            />
                                        </button>
                                    ) : (
                                        // Pas connecté : il faut d'abord créer un compte
                                        <Link to="/auth?mode=inscription" className={BOUTON_INSCRIPTION}>
                                            S’inscrire à la JPO
                                            <FaLocationArrow
                                                aria-hidden="true"
                                                className="transition-transform duration-300 group-hover:rotate-45"
                                            />
                                        </Link>
                                    )}

                                    {erreur && <p className="text-sm font-medium text-red-700" role="alert">{erreur}</p>}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
