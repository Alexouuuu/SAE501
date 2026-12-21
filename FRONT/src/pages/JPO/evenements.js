// Fonctions partagées par le programme, la page JPO et le détail d'une activité

const PARIS = { timeZone: "Europe/Paris" };

// Affiché quand l'admin n'a pas renseigné de lieu pour la JPO
export const LIEU_PAR_DEFAUT = "Université Gustave Eiffel — 17 rue Jablinot, 77100 Meaux";

// "Samedi 14 février 2027" (heure de Paris)
export function formaterDate(date) {
    const texte = date.toLocaleDateString("fr-FR", { ...PARIS, weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return texte.charAt(0).toUpperCase() + texte.slice(1);
}

// "9 h" ou "9 h 30" (heure de Paris)
export function formaterHeure(date) {
    const [heures, minutes] = date.toLocaleTimeString("fr-FR", { ...PARIS, hour: "2-digit", minute: "2-digit" }).split(":");
    return `${Number(heures)}\u00a0h${minutes === "00" ? "" : `\u00a0${minutes}`}`;
}

// Places d'une activité. capaciteMax à 0 ou absente : pas de limite (même règle que le back)
// court : sans le mot « places », quand un libellé « Places » est déjà affiché
//   decrirePlaces(a)       -> "29/30 places restantes"
//   decrirePlaces(a, true) -> "29/30 restantes"
export function decrirePlaces({ capaciteMax, nbrInscripts }, court = false) {
    const places = (nombre) => (court ? "" : nombre > 1 ? "places " : "place ");
    if (!capaciteMax) return court ? "Illimitées" : "Places illimitées";
    const restantes = capaciteMax - nbrInscripts;
    if (restantes <= 0) return "Complet";
    if (nbrInscripts === 0) return `${capaciteMax} ${places(capaciteMax)}au maximum`;
    return `${restantes}/${capaciteMax} ${places(restantes)}${restantes > 1 ? "restantes" : "restante"}`;
}

// Fin de l'URL d'une activité : { idEvenement: 2, titre: "Démo projets" } -> "2-demo-projets"
// L'id en tête distingue deux titres identiques et se relit avec Number.parseInt(slug)
export function slugActivite({ idEvenement, titre }) {
    const texte = titre
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    return `${idEvenement}-${texte}`;
}
