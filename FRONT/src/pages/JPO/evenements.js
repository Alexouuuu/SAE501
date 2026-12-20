// Fonctions partagées par le programme, la page JPO et le détail d'une activité

const PARIS = { timeZone: "Europe/Paris" };

// Affiché quand l'admin n'a pas renseigné de lieu pour la JPO.
export const LIEU_PAR_DEFAUT = "Université Gustave Eiffel — 17 rue Jablinot, 77100 Meaux";

export function formaterDate(date) {
    const texte = date.toLocaleDateString("fr-FR", { ...PARIS, weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return texte.charAt(0).toUpperCase() + texte.slice(1);
}

export function formaterHeure(date) {
    const [heures, minutes] = date.toLocaleTimeString("fr-FR", { ...PARIS, hour: "2-digit", minute: "2-digit" }).split(":");
    return `${Number(heures)}\u00a0h${minutes === "00" ? "" : `\u00a0${minutes}`}`;
}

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
