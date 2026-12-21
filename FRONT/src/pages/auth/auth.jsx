import { Link, useSearchParams } from "react-router-dom";

import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import Connexion from "./AuthComp/Connexion";
import Inscription from "./AuthComp/Inscription";
import photoIUT from "../../images/IUT.webp";

const ONGLETS = [
    { id: "connexion", label: "Connexion" },
    { id: "inscription", label: "Créer un compte" },
];

// Connexion / création de compte (onglet choisi par ?mode=inscription)
export default function Authentification() {
    const [searchParams, setSearchParams] = useSearchParams();
    const mode = searchParams.get("mode") === "inscription" ? "inscription" : "connexion";
    const isInscription = mode === "inscription";

    function changerMode(nouveauMode) {
        setSearchParams(nouveauMode === "inscription" ? { mode: "inscription" } : {}, { replace: true });
    }

    return (
        <section>
            <TitreProps titre="Connexion et inscription" />
            <Filarial titrePage={"Connexion et inscription"} />

            <section className="w-full">
                <div className="grid min-h-[calc(100svh-2.5rem)] lg:grid-cols-[0.8fr_1.2fr]">
                    <aside className="relative isolate flex flex-col justify-between overflow-hidden bg-[#212684] p-6 text-white sm:p-10 lg:px-16 lg:py-20">
                        <img
                            src={photoIUT}
                            alt=""
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover object-[40%_center] opacity-35 mix-blend-luminosity"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-[#212684]/90 via-[#212684]/60 to-[#212684]/85"
                        />

                        <div>
                            <p className="text-sm font-semibold uppercase tracking-[0.18em]">
                                Journée portes ouvertes
                            </p>
                            <h1 className="mt-3 text-2xl font-bold leading-tight sm:mt-4 sm:text-4xl">
                                Votre espace
                                <br className="hidden sm:block" /> personnel
                            </h1>
                            <p className="mt-4 leading-7 text-gray-100 sm:mt-5">
                                Créez un compte pour retrouver vos informations et vos
                                inscriptions aux évènements de la journée portes ouvertes.
                            </p>
                        </div>

                        <div className="mt-6 border-t border-white/30 pt-5 sm:mt-10 sm:pt-6">
                            <p className="text-sm text-gray-100">
                                Juste envie de visiter ? Certaines fonctionnalités
                                nécessitent un compte.
                            </p>
                            <Link
                                to="/"
                                className="mt-3 inline-flex font-semibold underline decoration-white/60 underline-offset-4 hover:decoration-[#92c56e] hover:decoration-2"
                            >
                                Continuer en tant que visiteur
                            </Link>
                        </div>
                    </aside>

                    <div className="border-y-4 border-mmi-bleu">
                        <div className="mx-auto w-full max-w-2xl p-6 sm:p-10 lg:py-20">
                            <div
                                role="tablist"
                                aria-label="Choisir entre connexion et création de compte"
                                className="flex flex-wrap gap-2 border-b border-gray-200 pb-5"
                            >
                                {ONGLETS.map((onglet) => {
                                    const actif = mode === onglet.id;

                                    return (
                                        <button
                                            key={onglet.id}
                                            id={`onglet-${onglet.id}`}
                                            type="button"
                                            role="tab"
                                            aria-selected={actif}
                                            aria-controls="panneau-auth"
                                            tabIndex={actif ? 0 : -1}
                                            onClick={() => changerMode(onglet.id)}
                                            className={`min-h-11 cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold transition ${actif
                                                ? "bg-[#212684] text-white"
                                                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                                }`}
                                        >
                                            {onglet.label}
                                        </button>
                                    );
                                })}
                            </div>

                            <div id="panneau-auth" role="tabpanel" aria-labelledby={`onglet-${mode}`}>
                                {isInscription ? (
                                    <Inscription />
                                ) : (
                                    <Connexion onCreateAccount={() => changerMode("inscription")} />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </section>
    );
}
