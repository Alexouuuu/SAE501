// Chargement des projets publiés, partagé entre l'accueil et la page Projets.
// Le back ne renvoie que les ids des images : on récupère le nom du fichier,
// puis l'image correspondante dans le dossier du front.

import { projetsApi, imagesApi } from "./api";
import placeholder from "../images/placeholder.webp";

// Images du dossier par nom de fichier : { "lecube.webp": url, ... } (import.meta.glob de Vite)
const imagesProjets = Object.fromEntries(
    Object.entries(import.meta.glob("../images/paccueil/petudiants/*", { eager: true, import: "default" }))
        .map(([chemin, url]) => [chemin.split("/").pop(), url])
);

// Libellé affiché pour chaque catégorie
export const LIBELLES_TYPE = {
    SITE_WEB: "Site web",
    AUDIOVISUEL: "Audiovisuel",
    DESIGN_GRAPHIQUE: "Design graphique",
    JEU_VIDEO: "Jeu vidéo",
    COMMUNICATION: "Communication",
    MODELISATION_3D: "3D",
    AUTRE: "Autre",
};

// Codes de catégorie d'un projet (anciens projets : un seul champ `type`).
export const typesDuProjet = (projet) => projet.types?.length ? projet.types : projet.type ? [projet.type] : [];

// Première image du projet : son id et son chemin (nom de fichier ou "upload:...")
export async function chargerImageProjet(projet) {
    const idImage = projet.idsIMG?.[0];
    const image = idImage ? await imagesApi.trouver(idImage) : null;
    return { idImage: idImage ?? null, cheminImage: image?.path ?? "" };
}

// Projets publiés, avec l'URL de leur image et le libellé de leurs catégories
export async function chargerProjets() {
    const projets = await projetsApi.listerPublies();
    return Promise.all(projets.map(async (projet) => {
        const { idImage, cheminImage } = await chargerImageProjet(projet);

        // Image importée par l'admin : servie par le back ; sinon, fichier du front
        const imgURL = cheminImage.startsWith("upload:")
            ? imagesApi.fichier(idImage)
            : imagesProjets[cheminImage] ?? placeholder;

        const typeCodes = typesDuProjet(projet);
        return {
            ...projet,
            typeCodes,
            type: typeCodes.map((type) => LIBELLES_TYPE[type] ?? type).join(", "),
            imgURL,
        };
    }));
}
