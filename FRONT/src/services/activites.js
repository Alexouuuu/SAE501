// Chargement des activités de la JPO depuis le back

import { evenementsApi, imagesApi } from "./api";

// Dates en objets Date, ids des images en URLs
function preparer(evenement) {
    const debut = new Date(evenement.debut);
    return {
        ...evenement,
        debut,
        fin: new Date(evenement.fin),
        images: (evenement.idsIMG ?? []).map((idImage) => imagesApi.fichier(idImage)),
        commencee: debut <= new Date(),
    };
}

// Toutes les activités d'une JPO, de la plus tôt à la plus tard
export async function chargerActivites(idJpo) {
    const evenements = await evenementsApi.listerParJpo(idJpo);
    return evenements.map(preparer).sort((a, b) => a.debut - b.debut || a.fin - b.fin);
}

// Renvoie l'activité, ou null si elle n'existe pas.
export async function chargerActivite(idEvenement) {
    if (!Number.isInteger(idEvenement)) return null;

    try {
        return preparer(await evenementsApi.trouver(idEvenement));
    } catch (e) {
        if (e.status === 404) return null;
        throw e;
    }
}
