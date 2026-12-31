// Accueil : projets étudiants (dans une fenêtre de navigateur avec leur vraie adresse)
// et liste datée des actualités

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaLocationArrow } from "react-icons/fa";
import { FiLock } from "react-icons/fi";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

import { actualitesApi } from "../../../services/api";
import { chargerProjets } from "../../../services/projets";

// Nombre de projets montrés sur l'accueil (les autres sont sur la page Projets)
const NB_PROJETS_ACCUEIL = 3;

// Espace laissé au-dessus des actualités quand elles suivent le scroll (32 px = 2rem)
const MARGE_HAUT_ACTUS = 32;

const UN_JOUR = 24 * 60 * 60 * 1000;

// Le back envoie un Instant : on ne garde que le jour
function lireDate(texte) {
    const date = new Date(texte);
    date.setHours(0, 0, 0, 0);
    return date;
}

const formaterDate = (date) =>
    date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

function delaiAvant(jours) {
    if (jours === 0) return "Aujourd'hui";
    if (jours === 1) return "Demain";
    return `Dans ${jours} jours`;
}

// Adresse affichée dans la barre du navigateur : sans protocole ni slash final
const adresseLisible = (url) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

const focusClair = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

// Carte d'un projet en forme de fenêtre de navigateur (lien si le site est en ligne)
function FenetreProjet({ projet, grand = false }) {
    const classes = `group flex flex-col overflow-hidden rounded-lg bg-white text-mmi-texte ${projet.lienExterne ? focusClair : ""}`;
    const contenu = (
        <>
            {/* Barre d'adresse : la vraie URL du projet */}
            {projet.lienExterne && (
                <div aria-hidden="true" className={`bg-mmi-bleu-pale ${grand ? "px-3.5 py-2.5" : "px-3 py-2"}`}>
                    <div className={`flex items-center gap-2 truncate rounded-full bg-white text-mmi-texte-doux ${grand ? "px-3 py-1.5 text-sm" : "px-2.5 py-1 text-xs"}`}>
                        <FiLock size={12} strokeWidth={2.2} className="shrink-0" />
                        <span className="truncate">{adresseLisible(projet.lienExterne)}</span>
                    </div>
                </div>
            )}
            <img
                src={projet.imgURL}
                alt=""
                loading="lazy"
                className={`w-full object-cover ${grand ? "aspect-16/10" : "aspect-16/8"}`}
            />
            <div className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 ${grand ? "px-5 py-4" : "px-4 py-3"}`}>
                <span className={`font-bold underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-mmi-vert motion-reduce:transition-none ${grand ? "text-xl" : "text-base"}`}>
                    {projet.titre}
                </span>
                <span className="text-sm text-mmi-texte-doux">{projet.type}</span>
            </div>
            {projet.lienExterne && <span className="sr-only"> (s'ouvre dans un nouvel onglet)</span>}
        </>
    );

    return projet.lienExterne ? (
        <a href={projet.lienExterne} target="_blank" rel="noopener noreferrer" className={classes}>
            {contenu}
        </a>
    ) : (
        <div className={classes}>{contenu}</div>
    );
}

export default function ProjetsActualites() {
    const grilleRef = useRef(null);
    const colonneActusRef = useRef(null);

    // Grand écran : la colonne des actualités reste épinglée pendant qu'on fait défiler les projets
    useEffect(() => {
        const mm = gsap.matchMedia();
        mm.add("(min-width: 1024px)", () => {
            const colonne = colonneActusRef.current;

            // On retire le décalage ajouté par useFadeInOnScroll, sinon il mange la marge du haut
            const fondu = colonne.closest(".fadeInOnScroll");
            const decalage = () => (fondu ? gsap.getProperty(fondu, "y") : 0);
            ScrollTrigger.create({
                trigger: colonne,
                start: () => `top-=${decalage()} top+=${MARGE_HAUT_ACTUS}`,
                endTrigger: grilleRef.current,
                end: () => `bottom-=${decalage()} top+=${MARGE_HAUT_ACTUS + colonne.offsetHeight}`,
                pin: true,
                pinSpacing: false,
                invalidateOnRefresh: true,
            });
        });
        return () => mm.revert();
    }, []);

    // null = en cours de chargement
    const [projetsAffiches, setProjetsAffiches] = useState(null);
    const [articles, setArticles] = useState(null);

    // Projets les plus récents + actualités publiées
    useEffect(() => {
        chargerProjets()
            .then((projets) => setProjetsAffiches(
                projets
                    .sort((a, b) => new Date(b.datePublication ?? 0) - new Date(a.datePublication ?? 0))
                    .slice(0, NB_PROJETS_ACCUEIL)
            ))
            .catch(() => setProjetsAffiches([]));

        actualitesApi.listerPubliees()
            .then((actualites) => setArticles(actualites.filter((a) => a.datePublication)))
            .catch(() => setArticles([]));
    }, []);

    // Le contenu chargé change la hauteur de la page : on recalcule les positions
    useEffect(() => {
        ScrollTrigger.refresh();
    }, [projetsAffiches, articles]);

    const aujourdHui = new Date();
    aujourdHui.setHours(0, 0, 0, 0);

    const datees = (articles ?? []).map((article) => {
        const date = lireDate(article.datePublication);
        return { ...article, date, jours: Math.round((date - aujourdHui) / UN_JOUR) };
    });

    // À venir d'abord (de la plus proche), puis passées (de la plus récente)
    const actus = [
        ...datees.filter((a) => a.jours >= 0).sort((a, b) => a.date - b.date),
        ...datees.filter((a) => a.jours < 0).sort((a, b) => b.date - a.date),
    ];

    const [projetVedette, ...autresProjets] = projetsAffiches ?? [];

    return (
        <section aria-labelledby="projets-actus-titre" className="bg-mmi-bleu-profond px-5 py-14 text-white sm:px-8 sm:py-16 lg:px-12">
            <div className="mx-auto max-w-7xl">
                <header>
                    <h2 id="projets-actus-titre" className="text-3xl font-bold tracking-tight sm:text-4xl">
                        Projets et actualités
                    </h2>
                    <div aria-hidden="true" className="mt-3 h-1 w-16 rounded-full bg-white" />
                    <p className="mt-5 max-w-xl leading-7 text-white/80 sm:text-lg">
                        Des sites conçus par les étudiants, et ce qui se passe au BUT MMI de Meaux.
                    </p>
                </header>

                <div ref={grilleRef} className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start lg:gap-14">
                    {/* Projets */}
                    <div className="flex flex-col gap-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h3 className="text-lg font-bold">Projets étudiants</h3>
                            <Link
                                to="/MMI/projets"
                                className={`group flex min-h-11 w-fit items-center gap-2 bg-white px-4 py-2 text-sm font-semibold text-mmi-bleu-profond transition-colors hover:bg-white/90 ${focusClair}`}
                            >
                                Voir tous les projets
                                <FaLocationArrow aria-hidden="true" className="mt-0.5 text-xs transition-transform duration-300 group-hover:rotate-45 motion-reduce:transition-none" />
                            </Link>
                        </div>

                        {projetsAffiches === null ? (
                            <p className="py-10 text-white/70">Chargement des projets…</p>
                        ) : projetVedette ? (
                            <>
                                <FenetreProjet projet={projetVedette} grand />
                                {autresProjets.length > 0 && (
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        {autresProjets.map((projet) => (
                                            <FenetreProjet key={projet.idProjet} projet={projet} />
                                        ))}
                                    </div>
                                )}
                            </>
                        ) : (
                            <p className="border-y border-white/25 py-5 text-white/80">Aucun projet pour le moment.</p>
                        )}
                    </div>

                    {/* Actualités : en premier sur mobile, épinglées sur grand écran */}
                    <div ref={colonneActusRef} className="order-first flex flex-col gap-5 lg:order-0">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h3 className="text-lg font-bold">Actualités</h3>
                            <Link
                                to="/MMI/actus"
                                className={`group flex min-h-11 w-fit items-center gap-2 border-2 border-white px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-mmi-bleu-profond ${focusClair}`}
                            >
                                Toutes les actualités
                                <FaLocationArrow aria-hidden="true" className="mt-0.5 text-xs transition-transform duration-300 group-hover:rotate-45 motion-reduce:transition-none" />
                            </Link>
                        </div>

                        {articles === null ? (
                            <p className="py-10 text-white/70">Chargement des actualités…</p>
                        ) : actus.length === 0 ? (
                            <p className="border-y border-white/25 py-5 text-white/80">Aucune actualité pour le moment.</p>
                        ) : (
                            <ol className="border-b border-white/25">
                                {actus.map((article, index) => {
                                    const aVenir = article.jours >= 0;
                                    return (
                                        <li key={article.idActualite} className="flex flex-col gap-1.5 border-t border-white/25 py-5">
                                            <p className="flex flex-wrap items-center gap-3 text-sm font-semibold">
                                                <time dateTime={article.datePublication} className={aVenir ? "text-white" : "text-white/80"}>
                                                    {formaterDate(article.date)}
                                                </time>
                                                {aVenir && (
                                                    <span className="rounded-full bg-mmi-vert-clair px-2.5 py-0.5 text-xs font-bold text-mmi-texte">
                                                        {delaiAvant(article.jours)}
                                                    </span>
                                                )}
                                            </p>
                                            <Link
                                                to={`/MMI/actus/${article.idActualite}`}
                                                className={`w-fit font-bold leading-snug underline decoration-transparent decoration-2 underline-offset-4 transition-colors hover:decoration-mmi-vert-clair motion-reduce:transition-none ${focusClair} ${index === 0 && aVenir ? "text-xl" : "text-lg"}`}
                                            >
                                                {article.titre}
                                            </Link>
                                            <p className="line-clamp-3 leading-relaxed text-white/80">
                                                {article.contenu?.replace(/\[(.+?)\]\(.+?\)/g, "$1").replace(/[*#]/g, "")}
                                            </p>
                                        </li>
                                    );
                                })}
                            </ol>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
