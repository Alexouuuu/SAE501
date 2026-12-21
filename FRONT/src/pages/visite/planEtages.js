// Plans SVG des étages (images/plans)
const plans = import.meta.glob("../../images/plans/*.svg", { eager: true, import: "default" });

// viewBox : zone du plan affichée ; salles : [nom, x, y, largeur, hauteur] dans le repère du SVG
const etage = (nom, fichier, viewBox, salles = []) => ({
    nom,
    image: plans[`../../images/plans/${fichier}.svg`],
    viewBox,
    salles: salles.map(([nom, x, y, w, h]) => ({ nom, x, y, w, h })),
});

// Du sous-sol au 4e étage (l'ordre sert aux flèches haut / bas)
export const etages = [
    etage("Sous-sol", "sous-sol", [-20, 0, 380, 480], [
        ["Salle SS-1", 70, 72, 130, 150],
        ["Salle SS-2", 215, 182, 103, 90],
        ["Salle SS-3", 35, 272, 245, 73],
    ]),
    etage("Rez-de-chaussée", "rdc", [12, 33, 1902, 1508], [
        ["Réfectoire", 653, 86, 184, 606],
        ["Entrée", 597, 1008, 61, 123],
        ["Accueil", 626, 1267, 286, 102],
        ["Amphi Luxembourg", 260, 1105, 262, 230],
        ["Amphi Bossuet", 1096, 1109, 226, 228],
    ]),
    etage("1er étage", "etage1", [0, 68, 3252, 818], [
        ["Secrétariat", 722, 177, 242, 113],
        ["Salle des profs", 894, 399, 352, 151],
    ]),
    etage("2e étage", "etage2", [0, 7, 3564, 2608], [
        ["Salle 204", 1172, 2024, 252, 242],
        ["Salle B4", 1676, 2024, 249, 245],
        ["Salle 212 / Gaming", 1606, 640, 251, 168],
        ["Salle 215", 1195, 1076, 277, 281],
        ["Salle 208", 1595, 78, 237, 255],
        ["Salle 209", 1936, 60, 140, 298],
    ]),
    etage("3e étage", "etage3", [11, 14, 3622, 2646], [
        ["Salle 316", 1176, 103, 268, 358],
        ["Salle 317", 1176, 461, 268, 353],
        ["Salle 318", 1176, 814, 268, 366],
        ["Salle 319", 1176, 1180, 327, 217],
        ["Salle 312", 1677, 605, 239, 209],
        ["Salle 311", 1677, 814, 239, 285],
        ["Studio fond vert", 1873, 69, 251, 268],
        ["Régie", 1873, 337, 251, 268],
        ["Salle 307", 1430, 98, 184, 196],
        ["Salle 308", 1620, 88, 244, 268],
    ]),
    etage("4e étage", "etage4", [0, 262, 4297, 1019]),
];
