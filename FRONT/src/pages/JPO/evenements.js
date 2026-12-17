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

export const Evenement = [
    {
        idEvenement: 1,
        titre: "Ouverture de la JPO",
        debut: 13,
        fin: 15,
        salle: "312",
        CapaciteMax: 30
    },
    {
        idEvenement: 2,
        titre: "Démonstration des projets",
        debut: 16,
        fin: 20,
        salle: "B2",
        CapaciteMax: 30
    },
    {
        idEvenement: 3,
        titre: "Ateliers MMI",
        debut: 16,
        fin: 20,
        salle: "B3",
        CapaciteMax: 30
    },
    {
        idEvenement: 4,
        titre: "Ouverture de la JPO",
        debut: 14,
        fin: 15,
        salle: "312",
        CapaciteMax: 30
    },
    {
        idEvenement: 5,
        titre: "Démonstration des projets",
        debut: 16,
        fin: 21,
        salle: "B2",
        CapaciteMax: 30
    },
    {
        idEvenement: 6,
        titre: "Ateliers MMI",
        debut: 12,
        fin: 20,
        salle: "B3",
        CapaciteMax: 30
    },
]
