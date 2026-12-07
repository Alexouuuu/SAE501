// Faux projets en attendant les données de l'API
// Champs : idProjet, titre, contenu, datePublication, statutProjet, type, imgURL, lienExterne, idAuteur

import placeholder from "../images/placeholder.webp";

const TYPES = ["Développement web", "Création graphique", "Audiovisuel"];

// changer length pour le nbr de tests
export const projets = Array.from({ length: 10 }, (_, index) => { // rajoute 10 projets pour tester
    const numero = index + 1;
    return {
        idProjet: numero,
        titre: `Projet ${numero}`,
        contenu: `Description courte du projet ${numero}.`,
        datePublication: `2026-${String(numero).padStart(2, "0")}-15`,
        statutProjet: "publié",
        type: TYPES[index % TYPES.length],
        imgURL: placeholder,
        lienExterne: null, // pas de lien pour l'instant
        idAuteur: (index % 3) + 1,
    };
});
