import { useEffect, useRef, useState } from "react";
import { ScrollSmoother } from "gsap/ScrollSmoother";

import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import BannerHead from "../../composants/miseEnPage/bannerHead";
import Loading from "../../composants/animations/loading";

import { HiArrowDownLeft } from "react-icons/hi2";
import { FaRegFolderOpen } from "react-icons/fa";

import Masonry from "../../composants/listes/masonry";

import { chargerProjets, LIBELLES_TYPE } from "../../services/projets";

import MotifsCotes from "../../composants/miseEnPage/motifsCotes";
import SelectFiltre from "../../composants/listes/SelectFiltre";
import Pagination from "../../composants/listes/pagination";

const PROJETS_PAR_PAGE = 10;

export default function Projets() {
    const [tousLesProjets, setTousLesProjets] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [categorie, setCategorie] = useState("");
    const [ordreDate, setOrdreDate] = useState("desc");
    const [page, setPage] = useState(1);
    const listeRef = useRef(null);

    // Tous les projets sont chargés : filtre, tri et pagination se font côté front
    useEffect(() => {
        chargerProjets()
            .then(setTousLesProjets)
            .catch((e) => setErreur(e.message))
            .finally(() => setChargement(false));
    }, []);

    const estVide = !chargement && tousLesProjets.length === 0;

    // Seules les catégories utilisées par au moins un projet sont proposées dans le filtre
    const typesPresents = new Set(tousLesProjets.flatMap((projet) => projet.typeCodes));
    const categoriesDisponibles = Object.entries(LIBELLES_TYPE).filter(([type]) => typesPresents.has(type));

    // Filtre par catégorie, puis tri par date
    const projetsFiltres = tousLesProjets
        .filter((projet) => !categorie || projet.typeCodes.includes(categorie))
        .sort((a, b) => {
            const dateA = a.datePublication ? Date.parse(a.datePublication) : 0;
            const dateB = b.datePublication ? Date.parse(b.datePublication) : 0;
            return ordreDate === "asc" ? dateA - dateB : dateB - dateA;
        });

    // Pagination
    const totalPages = Math.ceil(projetsFiltres.length / PROJETS_PAR_PAGE);
    const projetsPage = projetsFiltres.slice((page - 1) * PROJETS_PAR_PAGE, page * PROJETS_PAR_PAGE);

    // Changer de filtre ou de tri ramène à la première page
    function filtrer(setFiltre, valeur) {
        setFiltre(valeur);
        setPage(1);
    }

    // Changer de page remonte en haut de la liste
    function changerPage(nouvellePage) {
        setPage(nouvellePage);
        const anime = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const smoother = ScrollSmoother.get();
        if (smoother) smoother.scrollTo(listeRef.current, anime, "top 32px");
        else listeRef.current?.scrollIntoView({ behavior: anime ? "smooth" : "auto" });
    }

    return (
        <section className="flex min-h-screen flex-col">
            <TitreProps titre={"Projets MMI"} />
            <BannerHead/>
            <Filarial titrePage={"Les projets MMI"} />

            <div className="relative flex flex-1 flex-col">
                {/* Motifs SVG sur les côtés, hors du max-w-7xl */}
                <MotifsCotes />

                <section className="max-w-7xl w-full mx-auto mt-5 flex flex-1 flex-col">
                    <div className="mb-15 flex items-center justify-between gap-6 px-5 pt-8 pb-6 sm:px-8 lg:px-12">
                        <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-mmi-bleu sm:text-4xl lg:text-5xl">
                            Des projets étudiants
                        </h2>
                        {!estVide && !chargement && (
                            <HiArrowDownLeft aria-hidden="true" className="shrink-0 text-3xl text-mmi-bleu sm:text-6xl lg:text-5xl" />
                        )}
                    </div>

                    <div ref={listeRef} className="flex flex-1 flex-col px-5 pb-16 sm:px-8 lg:px-12">
                        {/* Filtres */}
                        {!chargement && !estVide && (
                            <div className="mb-6 flex flex-wrap items-end gap-4">
                                <SelectFiltre label="Catégorie" value={categorie} onChange={(valeur) => filtrer(setCategorie, valeur)}>
                                    <option value="">Toutes les catégories</option>
                                    {categoriesDisponibles.map(([type, libelle]) => (
                                        <option key={type} value={type}>{libelle}</option>
                                    ))}
                                </SelectFiltre>
                                <SelectFiltre label="Trier par date" value={ordreDate} onChange={(valeur) => filtrer(setOrdreDate, valeur)} largeur="min-w-56">
                                    <option value="desc">Plus récent</option>
                                    <option value="asc">Plus ancien</option>
                                </SelectFiltre>
                            </div>
                        )}

                        {/* Chargement, liste vide, aucun résultat ou grille des projets */}
                        {chargement ? (
                            <Loading />
                        ) : estVide ? (
                            <div className="mx-auto flex w-full max-w-2xl flex-col items-center rounded-xl border-2 border-dashed border-mmi-bleu/30 bg-mmi-bleu/5 px-6 py-12 text-center sm:px-12 sm:py-16">
                                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-mmi-bleu text-white">
                                    <FaRegFolderOpen aria-hidden="true" className="h-7 w-7" />
                                </span>
                                <p className="mt-6 text-2xl font-extrabold tracking-tight text-mmi-bleu sm:text-3xl">
                                    {erreur ? "Impossible de charger les projets" : "Aucun projet pour le moment"}
                                </p>
                                <p className="mt-3 max-w-md leading-7 text-gray-600">
                                    {erreur ? "Merci de réessayer plus tard." : "Les projets des étudiants seront bientôt publiés ici"}
                                </p>
                            </div>
                        ) : projetsFiltres.length === 0 ? (
                            <p className="py-8 text-center text-gray-600">Aucun projet ne correspond à ces filtres.</p>
                        ) : (
                            <>
                                {/* La lightbox ne fait défiler que les projets de la page courante */}
                                <Masonry
                                    projets={projetsPage}
                                    columnWidth={450}
                                    gap={16}
                                    radius={8}
                                    animateFrom="bottom"
                                    hoverEffect="lift"
                                    captions="always"
                                    lightbox
                                    draggable={false}
                                />
                                <Pagination page={page} totalPages={totalPages} onChange={changerPage} className="mt-12" />
                            </>
                        )}
                    </div>
                </section>
            </div>
        </section>
    );
}
