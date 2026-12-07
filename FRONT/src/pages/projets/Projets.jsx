import TitreProps from "../../composants/titreProps";
import Filarial from "../../composants/filArial";
import BannerHead from "../../composants/bannerHead";
import { HiArrowDownLeft } from "react-icons/hi2";
import { FaRegFolderOpen } from "react-icons/fa";
import Masonry from "../../composants/masonry";
import { projets } from "../../services/projets";

import imgLeCube from "../../images/paccueil/petudiants/lecube.webp";
import imgPortfolio from "../../images/paccueil/petudiants/adamP.webp";
import imgGlobe from "../../images/paccueil/petudiants/globe.webp";
import imgLeMans from "../../images/paccueil/petudiants/lemans.webp";
import imgDatasense from "../../images/paccueil/petudiants/datasense.webp";

// utilisé placeholder en attendant
// idProjet, titre, contenu, datePublication, statutProjet, type, imgURL, lienExterne, idAuteur

const projetsExistants = [
    { idProjet: 101, titre: "Le Cube", contenu: "", datePublication: null, statutProjet: "publié", type: "Webdocumentaire", imgURL: imgLeCube, lienExterne: "https://mloks77.github.io/SAE302-LeCube/", idAuteur: null },
    { idProjet: 102, titre: "Adam Gosmat", contenu: "", datePublication: null, statutProjet: "publié", type: "Portfolio", imgURL: imgPortfolio, lienExterne: "https://adamgosmat.com/", idAuteur: null },
    { idProjet: 103, titre: "Globe collaboratif 3D", contenu: "", datePublication: null, statutProjet: "publié", type: "Site collaboratif", imgURL: imgGlobe, lienExterne: "https://globemmi2.netlify.app/", idAuteur: null },
    { idProjet: 104, titre: "Le circuit du Mans", contenu: "", datePublication: null, statutProjet: "publié", type: "3D", imgURL: imgLeMans, lienExterne: "https://sae401-circuit-24h-du-mans.vercel.app/circuit2.html", idAuteur: null },
    { idProjet: 105, titre: "Datasense", contenu: "", datePublication: null, statutProjet: "publié", type: "Datavisualisation", imgURL: imgDatasense, lienExterne: "https://dataviz-datasense.alwaysdata.net", idAuteur: null },
];
const tousLesProjets = [...projetsExistants, ...projets];

export default function Projets() {
    const estVide = tousLesProjets.length === 0;

    return (
        <section className="flex min-h-screen flex-col">
            <TitreProps titre={"Projets MMI"} />
            <BannerHead/>
            <Filarial titrePage={"Les projets MMI"} />

            {/* flex-1 + flex-col : la section prend la hauteur restante pour que l'encadré "aucun projet" la remplisse */}
            <section className="max-w-7xl w-full mx-auto mt-5 flex flex-1 flex-col">

                <div className="mb-15 flex items-center justify-between gap-6 px-5 pt-8 pb-6 sm:px-8 lg:px-12">
                    <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-mmi-bleu sm:text-4xl lg:text-5xl">
                        Des projets étudiants
                    </h2>
                    {!estVide && (
                        <HiArrowDownLeft aria-hidden="true" className="shrink-0 text-5xl text-mmi-bleu sm:text-6xl lg:text-7xl" />
                    )}
                </div>

                <div className="flex flex-1 flex-col px-5 pb-16 sm:px-8 lg:px-12">

                    {estVide ? (
                        // Aucun projet : même encadré que le programme vide de la JPO
                        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed border-mmi-bleu/30 bg-mmi-bleu/5 px-6 py-12 text-center">
                            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-mmi-bleu text-white">
                                <FaRegFolderOpen aria-hidden="true" className="h-7 w-7" />
                            </span>
                            <p className="mt-5 text-xl font-bold text-mmi-bleu sm:text-2xl">
                                Aucun projet pour le moment
                            </p>
                            <p className="mt-2 text-slate-600">Les projets des étudiants seront bientôt publiés ici</p>
                        </div>
                    ) : (
                        <Masonry
                            projets={tousLesProjets}
                            columnWidth={350}
                            gap={14}
                            radius={12}
                            animateFrom="bottom"
                            hoverEffect="lift"
                            captions="always"
                            lightbox
                            draggable={false}
                        />
                    )}
                    
                </div>
            </section>
        </section>
    );
}
