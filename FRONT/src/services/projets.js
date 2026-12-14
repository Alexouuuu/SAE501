// Chargement des projets publiés, partagé entre l'accueil et la page Projets.
// Le back ne renvoie que les ids des images : on récupère le nom du fichier,
// puis l'image correspondante dans le dossier du front.

import { projetsApi, imagesApi } from "./api";
import placeholder from "../images/placeholder.webp";

// import.meta.glob (Vite) importe toutes les images du dossier -> { "lecube.webp": url, "globe.webp": url, ... }
const imagesProjets = Object.fromEntries(
    Object.entries(import.meta.glob("../images/paccueil/petudiants/*", { eager: true, import: "default" }))
        .map(([chemin, url]) => [chemin.split("/").pop(), url])
);

export const LIBELLES_TYPE = {
    SITE_WEB: "Site web",
    AUDIOVISUEL: "Audiovisuel",
    DESIGN_GRAPHIQUE: "Design graphique",
    JEU_VIDEO: "Jeu vidéo",
    COMMUNICATION: "Communication",
    MODELISATION_3D: "3D",
    AUTRE: "Autre",
};

export async function chargerImageProjet(projet) {
    const idImage = projet.idsIMG?.[0];
    const image = idImage ? await imagesApi.trouver(idImage) : null;
    return { idImage: idImage ?? null, cheminImage: image?.path ?? "" };
}

export async function chargerProjets() {
    const projets = await projetsApi.listerPublies();
    return Promise.all(projets.map(async (projet) => {
        const { idImage, cheminImage } = await chargerImageProjet(projet);
        const imgURL = cheminImage.startsWith("upload:")
            ? imagesApi.fichier(idImage)
            : imagesProjets[cheminImage] ?? placeholder;
        const typeCodes = projet.types?.length ? projet.types : projet.type ? [projet.type] : [];
        return {
            ...projet,
            typeCodes,
            type: typeCodes.map((type) => LIBELLES_TYPE[type] ?? type).join(", "),
            imgURL,
        };
    }));
}
