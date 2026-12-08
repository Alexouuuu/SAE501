import { useEffect, useState } from "react";
import TitreProps from "../../composants/titreProps";
import Filarial from "../../composants/filArial";
import BannerHead from "../../composants/bannerHead";
import Loading from "../../composants/loading";
import { HiArrowDownLeft } from "react-icons/hi2";
import { FaRegFolderOpen } from "react-icons/fa";

import Masonry from "../../composants/masonry";
import { projetsApi, imagesApi } from "../../services/api";

import patternGauche from "../../images/svg/pattern-side-left.svg";
import patternDroite from "../../images/svg/pattern-side.svg";
import placeholder from "../../images/placeholder.webp";

// import.meta.glob (Vite) importe toutes les images du dossier -> { "lecube.webp": url, "globe.webp": url, ... }
const imagesProjets = Object.fromEntries(
    Object.entries(import.meta.glob("../../images/paccueil/petudiants/*", { eager: true, import: "default" }))
        .map(([chemin, url]) => [chemin.split("/").pop(), url])
);

const LIBELLES_TYPE = {
    SITE_WEB: "Site web",
    AUDIOVISUEL: "Audiovisuel",
    DESIGN_GRAPHIQUE: "Design graphique",
    JEU_VIDEO: "Jeu vidéo",
    COMMUNICATION: "Communication",
    MODELISATION_3D: "3D",
    AUTRE: "Autre",
};

// le back ne renvoie que les ids des images
async function chargerProjets() {
    const projets = await projetsApi.listerPublies();
    return Promise.all(projets.map(async (projet) => {
        const idImage = projet.idsIMG[0];
        const image = idImage ? await imagesApi.trouver(idImage) : null;
        return {
            ...projet,
            type: LIBELLES_TYPE[projet.type] ?? projet.type,
            imgURL: imagesProjets[image?.path] ?? placeholder,
        };
    }));
}

export default function Projets() {
    const [tousLesProjets, setTousLesProjets] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState(null);

    useEffect(() => {
        chargerProjets()
            .then(setTousLesProjets)
            .catch((e) => setErreur(e.message))
            .finally(() => setChargement(false));
    }, []);

    const estVide = !chargement && tousLesProjets.length === 0;

    return (
        <section className="flex min-h-screen flex-col">
            <TitreProps titre={"Projets MMI"} />
            <BannerHead/>
            <Filarial titrePage={"Les projets MMI"} />

            
            <div className="relative flex flex-1 flex-col">
                {/* motifs svg sur les côtés, dans l'espace hors du max-w-7xl*/}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 hidden w-[calc((100%-80rem)/2)] bg-no-repeat xl:block"
                    style={{ backgroundImage: `url(${patternGauche})`, backgroundSize: "100% 100%", maskImage: "linear-gradient(to right, #000 55%, transparent)" }}
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 hidden w-[calc((100%-80rem)/2)] bg-no-repeat xl:block"
                    style={{ backgroundImage: `url(${patternDroite})`, backgroundSize: "100% 100%", maskImage: "linear-gradient(to left, #000 55%, transparent)" }}
                />

                <section className="max-w-7xl w-full mx-auto mt-5 flex flex-1 flex-col">
                    <div className="mb-15 flex items-center justify-between gap-6 px-5 pt-8 pb-6 sm:px-8 lg:px-12">
                        <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-mmi-bleu sm:text-4xl lg:text-5xl">
                            Des projets étudiants
                        </h2>
                        {!estVide && !chargement && (
                            <HiArrowDownLeft aria-hidden="true" className="shrink-0 text-3xl text-mmi-bleu sm:text-6xl lg:text-5xl" />
                        )}
                    </div>

                    <div className="flex flex-1 flex-col px-5 pb-16 sm:px-8 lg:px-12">
                        {chargement ? (
                            <Loading />
                        ) : estVide ? (
                            // Aucun projet (ou back injoignable) = même encadré que le programme vide de la JPO
                            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed border-mmi-bleu/30 bg-mmi-bleu/5 px-6 py-12 text-center">
                                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-mmi-bleu text-white">
                                    <FaRegFolderOpen aria-hidden="true" className="h-7 w-7" />
                                </span>
                                <p className="mt-5 text-xl font-bold text-mmi-bleu sm:text-2xl">
                                    {erreur ? "Impossible de charger les projets" : "Aucun projet pour le moment"}
                                </p>
                                <p className="mt-2 text-slate-600">
                                    {erreur ? "Merci de réessayer plus tard." : "Les projets des étudiants seront bientôt publiés ici"}
                                </p>
                            </div>
                        ) : (
                            <Masonry
                                projets={tousLesProjets}
                                columnWidth={350}
                                gap={16}
                                radius={8}
                                animateFrom="bottom"
                                hoverEffect="lift"
                                captions="always"
                                lightbox
                                draggable={false}
                            />
                        )}

                    </div>
                </section>
            </div>
        </section>
    );
}
