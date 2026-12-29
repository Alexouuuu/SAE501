import { FaArrowUpRightFromSquare, FaCheck, FaLocationDot } from "react-icons/fa6";
import { Motif } from "../../../composants/miseEnPage/motifsCotes";
import programmeNational from "../../../images/pdf/PN-LP-BUT-MMI2027.pdf?url";

// Seul le parcours proposé à Meaux est décrit
const parcoursMeaux = {
    titre: "Développement web et dispositifs interactifs",
    objectif:
        "Concevoir et développer des sites, des applications et des dispositifs numériques interactifs.",
    competences: [
        "Intégration et développement web",
        "Création d'applications mobiles",
        "Conception de services web et de dispositifs interactifs",
    ],
    debouches: [
        "Développeur·se web",
        "Développeur·se mobile",
        "Webmaster",
        "Intégrateur·rice de réalité virtuelle / dispositifs interactifs",
    ],
    lien: "https://www.onisep.fr/ressources/univers-formation/formations/post-bac/but-metiers-du-multimedia-et-de-l-internet-parcours-developpement-web-et-dispositifs-interactifs",
};

// Les autres parcours : juste le nom et le lien Onisep
const autresParcours = [
    {
        titre: "Création numérique",
        lien: "https://www.onisep.fr/ressources/univers-formation/formations/post-bac/but-metiers-du-multimedia-et-de-l-internet-parcours-creation-numerique",
    },
    {
        titre: "Création numérique & Création de contenu",
        lien: "https://www.onisep.fr/ressources/univers-formation/formations/post-bac/but-metiers-du-multimedia-et-de-l-internet-parcours-strategie-de-communication-numerique-et-design-d-experience",
    },
];

// Icône de lien externe (petit décalage au survol)
const iconeLienExterne =
    "shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none";

// Liste cochée (compétences, débouchés)
function Liste({ titre, elements }) {
    return (
        <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white/70">{titre}</h4>
            <ul className="mt-3 space-y-2.5 leading-6 text-white">
                {elements.map((element) => (
                    <li key={element} className="flex gap-3">
                        <FaCheck aria-hidden="true" className="mt-1 shrink-0 text-mmi-vert-clair" />
                        {element}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function DomainesFormation() {
    return (
        <section aria-labelledby="parcours-titre" className="relative scroll-mt-8 bg-white px-5 py-14 sm:px-8 sm:py-16 lg:px-12">
            <Motif cote="droite" className="hidden md:block -top-56 -bottom-32 w-1/2" />

            <div className="relative mx-auto max-w-7xl">
                <header className="max-w-3xl">
                    <h2 id="parcours-titre" className="text-3xl font-bold text-gray-900 sm:text-4xl">
                        Trois parcours, un seul à Meaux
                    </h2>
                    <p className="mt-5 text-lg leading-8 text-mmi-texte-doux">
                        Le BUT MMI se décline en trois parcours, celui de Meaux n'en propose qu'un :
                    </p>
                </header>

                {/* Parcours proposé à Meaux, mis en avant */}
                <article className="mt-10 grid overflow-hidden rounded-2xl bg-mmi-bleu-profond text-white lg:grid-cols-[1.1fr_1fr]">
                    <div className="flex flex-col items-start gap-6 p-7 sm:p-10 lg:p-12">
                        <p className="inline-flex items-center gap-2 rounded-full bg-mmi-vert px-4 py-1.5 text-sm font-bold text-white">
                            <FaLocationDot aria-hidden="true" />
                            Proposé à Meaux
                        </p>
                        <h3 className="text-balance text-3xl font-extrabold leading-tight sm:text-4xl">
                            {parcoursMeaux.titre}
                        </h3>
                        <p className="max-w-xl text-lg leading-8 text-white/85">
                            {parcoursMeaux.objectif}
                        </p>
                        <div className="mt-auto flex flex-wrap gap-3 pt-2">
                            <a
                                href={parcoursMeaux.lien}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group inline-flex min-h-12 items-center gap-3 bg-white px-5 font-semibold text-mmi-bleu-profond transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                            >
                                En savoir plus sur l'Onisep
                                <span className="sr-only"> (Nouvel Onglet)</span>
                                <FaArrowUpRightFromSquare aria-hidden="true" className={`text-sm ${iconeLienExterne}`} />
                            </a>
                            <a
                                href={programmeNational}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group inline-flex min-h-12 items-center gap-3 rounded-md bg-mmi-vert px-5 font-semibold text-white transition-colors hover:bg-mmi-vert/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                            >
                                Programme national 2027
                                <span className="sr-only"> (PDF, nouvel onglet)</span>
                                <FaArrowUpRightFromSquare aria-hidden="true" className={`text-sm ${iconeLienExterne}`} />
                            </a>
                        </div>
                    </div>

                    <div className="grid content-center gap-8 bg-white/8 p-7 sm:grid-cols-2 sm:p-10 lg:grid-cols-1 lg:p-12">
                        <Liste titre="Compétences clés" elements={parcoursMeaux.competences} />
                        <Liste titre="Exemples de débouchés" elements={parcoursMeaux.debouches} />
                    </div>
                </article>

                {/* Les deux autres parcours : nom + lien vers l'Onisep */}
                <div className="mt-6">
                    <ul className="mt-5 grid gap-4 md:grid-cols-2">
                        {autresParcours.map((item) => (
                            <li key={item.titre} className="flex">
                                <a
                                    href={item.lien}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group flex w-full items-center justify-between gap-4 rounded-xl border border-gray-200 bg-[#f6f5fa] px-6 py-5 font-bold text-mmi-bleu-profond transition-colors hover:border-mmi-bleu hover:bg-mmi-bleu-pale focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mmi-bleu sm:text-lg"
                                >
                                    {item.titre}
                                    <span className="sr-only"> : voir sur l'Onisep (Nouvel Onglet)</span>
                                    <FaArrowUpRightFromSquare aria-hidden="true" className={iconeLienExterne} />
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}
