// Chargement d'une activité de la JPO pour sa page de détail.

import { evenementsApi, imagesApi } from "./api";

// Renvoie l'activité, ou null si elle n'existe pas.
export async function chargerActivite(idEvenement) {
    if (!Number.isInteger(idEvenement)) return null;

    try {
        const evenement = await evenementsApi.trouver(idEvenement);
        const debut = new Date(evenement.debut);
        return {
            ...evenement,
            debut,
            fin: new Date(evenement.fin),
            images: (evenement.idsIMG ?? []).map((idImage) => imagesApi.fichier(idImage)),
            commencee: debut <= new Date(),
        };
    } catch (e) {
        if (e.status === 404) return null;
        throw e;
    }
}
