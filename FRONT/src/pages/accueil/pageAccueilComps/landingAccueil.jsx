import SeparatorHaut from "../../../composants/miseEnPage/separatorhaut";
import SeparatorBas from "../../../composants/miseEnPage/separatorbas";

import { Link } from "react-router-dom";

import { IoMdMail } from "react-icons/io";
import { CiCircleInfo } from "react-icons/ci";

import bg from "../../../images/IUT.webp"
import InscriptionAccueil from "./InscriptionAccueil";
import { useJpo } from "../../../session/useJpo";

const boutonSecondaire = "group gap-3 whitespace-nowrap inline-flex min-h-12 items-center justify-center rounded-md border-2 border-white px-4 text-center font-semibold transition-colors hover:bg-white hover:text-[#2f2a85] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

// Bannière d'accueil : photo de l'IUT, date de la JPO et liens principaux
// titre et date : calculés depuis la prochaine JPO du back (JpoProvider), sauf s'ils sont passés en props
export default function LandingAccueil({
    titre,
    soustitre = "L'université Gustave Eiffel vous ouvre ses portes pour découvrir la formation BUT MMI à l'IUT de Meaux.",
    date,
    backgroundImage = bg,
}) {
    // JPO en cours = la prochaine à venir (la plus proche), sinon la plus récente
    const { jpo, chargement } = useJpo();

    // "BUT MMI. JPO 2027" : année de la date de la JPO ; sans JPO, pas d'année
    const titreAffiche = titre ?? (jpo ? `BUT MMI. JPO ${jpo.dateJpo.getFullYear()}` : "BUT MMI. JPO");
    // "30 JANVIER 2027" ; sans JPO : date à venir
    const dateAffichee =
        date ??
        (jpo
            ? jpo.dateJpo.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }).toUpperCase()
            : "DATE À VENIR");

    return (
        <section>
            <div className="relative isolate flex min-h-[70svh] w-full items-center overflow-hidden py-20 sm:py-24">
                <img
                    src={backgroundImage}
                    alt=""
                    className="absolute inset-0 -z-10 h-full w-full object-cover object-center"
                />

                {/* Voile bleu : uni sur mobile, dégradé sur grand écran */}
                <div className="absolute inset-0 -z-10 bg-[#2f2a85]/80 lg:bg-transparent lg:bg-linear-to-r lg:from-[#2f2a85]/90 lg:via-[#2f2a85]/70 lg:to-[#2f2a85]/40" />

                <div className="mx-auto w-full max-w-[100rem] px-6 text-left text-white sm:px-10 md:px-16">
                    {/* Pendant le chargement : pastille invisible mais à sa place (la page ne saute pas) */}
                    <p
                        className={`mb-6 inline-block rounded-full bg-mmi-vert px-4 py-1.5 text-lg font-bold tracking-wide text-white ${
                            chargement && !date ? "invisible" : ""
                        }`}
                    >
                        {chargement && !date ? "\u00a0" : dateAffichee}
                    </p>
                    <h1 className="max-w-4xl text-balance text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl xl:text-[5.25rem] 2xl:text-8xl">
                        {titreAffiche}
                    </h1>
                    <p className="mt-6 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg xl:text-xl">
                        {soustitre}
                    </p>

                    {/* Bouton principal et message selon la situation (connecté, inscrit...), puis les autres boutons */}
                    <InscriptionAccueil>
                        <Link to="/JPO/jpo-details" className={boutonSecondaire}>
                            Infos sur la JPO
                            <CiCircleInfo
                                aria-hidden="true"
                                className="mt-1 shrink-0 scale-110 transform transition-transform duration-300 group-hover:scale-130"
                            />
                        </Link>
                        <Link to="/contact" className={boutonSecondaire}>
                            Nous contacter
                            <IoMdMail
                                aria-hidden="true"
                                className="mt-1 shrink-0 transform transition-transform duration-300 group-hover:translate-x-1"
                            />
                        </Link>
                    </InscriptionAccueil>
                </div>
            </div>

            {/* Bande décorative sous la bannière */}
            <div>
                <SeparatorHaut />
                <div className="w-full my-5"></div>
                <SeparatorBas />
            </div>
        </section>
    );
}
