// Activités de la JPO, partagées par le programme et la page JPO
// idEvenement, titre, debut, fin, description, salle, CapaciteMax, nbrInscrits

// Fin de l'URL d'une activité : { idEvenement: 2, titre: "Démonstration des projets" } -> "2-demonstration-des-projets"
// L'id reste devant car deux activités peuvent avoir le même titre (et Number.parseInt(slug) permet de le retrouver)
export function slugActivite({ idEvenement, titre }) {
    const texte = titre
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    return `${idEvenement}-${texte}`;
}

// Vide tant que les vraies activités ne sont pas chargées depuis le back
export const Evenement = [];
