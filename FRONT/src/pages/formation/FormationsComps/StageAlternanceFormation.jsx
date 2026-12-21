import { FaBriefcase } from "react-icons/fa";

// Durée des stages par année (min et max en semaines)
const stages = [
    {
        annee: "BUT 1",
        duree: "2 semaines ou +",
        min: 2,
        max: 8,
        texte: "Une première immersion en entreprise pour découvrir les métiers du numérique.",
    },
    {
        annee: "BUT 2",
        duree: "8 à 12 semaines",
        min: 8,
        max: 12,
        texte: "Mettre en pratique ses compétences sur des projets concrets, au sein d'une équipe.",
    },
    {
        annee: "BUT 3",
        duree: "12 à 16 semaines",
        min: 12,
        max: 16,
        texte: "Un stage long pour préparer l'entrée dans la vie active ou la poursuite d'études.",
        alternance: true,
    },
];

// Échelle commune des barres : 16 semaines = 100 %
const SEMAINES_MAX = 16;
const pourcentage = (semaines) => `${(semaines / SEMAINES_MAX) * 100}%`;

export default function StageAlternanceFormation() {
    return (
        <section aria-labelledby="stages-titre" className="bg-[#2f2a85] px-5 pt-14 pb-20 text-white sm:px-8 sm:pt-16 sm:pb-24 lg:px-12">
            <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
                {/* Texte d'intro + encadré alternance */}
                <div className="flex flex-col items-start">
                    <p className="text-sm font-semibold uppercase tracking-[0.16em]">
                        Expérience professionnelle
                    </p>
                    <h2 id="stages-titre" className="mt-3 text-3xl font-bold sm:text-4xl">
                        Stages et alternance
                    </h2>
                    <div aria-hidden="true" className="mt-3 h-1 w-16 rounded-full bg-white" />
                    <p className="mt-6 text-lg leading-8 text-white/90">
                        Chaque année du BUT MMI comprend un stage en entreprise. Leur durée augmente au fil
                        de la formation, pour arriver en 3<sup>e</sup> année à plusieurs mois sur le terrain.
                    </p>

                    <div className="mt-8 flex gap-4 rounded-xl border-2 border-white/30 p-5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#2f2a85]">
                            <FaBriefcase aria-hidden="true" />
                        </span>
                        <div>
                            <h3 className="text-lg font-bold">Et l'alternance ?</h3>
                            <p className="mt-1 leading-7 text-white/85">
                                L'alternance est possible uniquement en 3<sup>e</sup> année. Le calendrier
                                peut varier suivant l'année.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Durées des stages sur une échelle commune */}
                <div>
                    <ol className="space-y-8">
                        {stages.map((stage) => (
                            <li key={stage.annee}>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                    <h3 className="flex items-baseline gap-3">
                                        <span className="rounded-full border-2 border-white px-3 py-0.5 text-sm font-bold">
                                            {stage.annee}
                                        </span>
                                        <span className="text-2xl font-extrabold sm:text-3xl">{stage.duree}</span>
                                    </h3>
                                    {stage.alternance && (
                                        <span className="rounded-full bg-mmi-vert px-3 py-1 text-sm font-bold">
                                            ou en alternance sur l'année
                                        </span>
                                    )}
                                </div>
                                <p className="mt-2 leading-7 text-white/85">{stage.texte}</p>

                                {/* Plein = durée minimale, clair = jusqu'à la durée maximale */}
                                <div aria-hidden="true" className="relative mt-4 h-3 overflow-hidden rounded-full bg-white/15">
                                    <div
                                        className="absolute inset-y-0 left-0 rounded-full bg-mmi-vert/45"
                                        style={{ width: pourcentage(stage.max) }}
                                    />
                                    <div
                                        className="absolute inset-y-0 left-0 rounded-full bg-mmi-vert"
                                        style={{ width: pourcentage(stage.min) }}
                                    />
                                </div>
                            </li>
                        ))}
                    </ol>

                    {/* Graduations de l'échelle */}
                    <div aria-hidden="true" className="mt-3 flex justify-between text-xs font-semibold text-white/60">
                        {[0, 4, 8, 12, 16].map((semaine) => (
                            <span key={semaine}>{semaine === SEMAINES_MAX ? `${semaine} sem.` : semaine}</span>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
