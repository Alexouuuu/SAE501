
// toutes les API passent par ici 
// ça permet d'intercepter et reconvertir en json si possible

// ex d'utilisation dans un fichier :

// import { useEffect, useState } from "react";
// import { projetsApi } from "../../services/api";

// export default function Projets() {
//     const [projets, setProjets] = useState([]);       // vide au départ
//     const [chargement, setChargement] = useState(true);
//     const [erreur, setErreur] = useState(null);

//     useEffect(() => {
//         projetsApi.listerPublies()
//             .then((donnees) => setProjets(donnees))    // la réponse du back arrive ici
//             .catch((e) => setErreur(e.message))        // message écrit dans le back
//             .finally(() => setChargement(false));
//     }, []); // [] = une seule fois, à l'affichage de la page

//     const tousLesProjets = [...projetsExistants, ...projets];
//     // ... reste du JSX, avec éventuellement {chargement && ...} et {erreur && ...}
// }

async function requete(chemin, { method = "GET", body } = {}) {
    const corpsFormulaire = typeof FormData !== "undefined" && body instanceof FormData;
    const reponse = await fetch(chemin, {
        method,
        headers: body !== undefined && !corpsFormulaire ? { "Content-Type": "application/json" } : {},
        body: corpsFormulaire ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });

    // On lit le texte
    const texte = await reponse.text();

    if (!reponse.ok) {
        // Spring renvoie { status, error, message, ... } : on garde le message écrit dans le BACK
        let message = `Erreur HTTP ${reponse.status}`;
        try {
            message = JSON.parse(texte).message || message; // transform json -> obj
        } catch {
            // corps vide ou pas du JSON : on garde le message par défaut
        }
        const erreur = new Error(message);
        erreur.status = reponse.status; // pratique pour tester 401 (pas connecté) ou 403 (pas admin)
        throw erreur;
    }

    return texte ? JSON.parse(texte) : null;
}

const get = (chemin) => requete(chemin);
const post = (chemin, body) => requete(chemin, { method: "POST", body });
const put = (chemin, body) => requete(chemin, { method: "PUT", body });
const patch = (chemin, body) => requete(chemin, { method: "PATCH", body });
const del = (chemin) => requete(chemin, { method: "DELETE" });


// -----------------------------------------------------------------------------

// api d'authentification (/api/auth) 
// donnees inscription : { nom, prenom, email, password, genre, dateNaissance, adresse, complementAdresse, codePostal, ville, interesseFormation }

export const authApi = {
    register: (donnees) => post("/api/auth/register", donnees),
    login: (email, password) => post("/api/auth/login", { email, password }),
    session: () => get("/api/auth/session"), // erreur 401 si personne n'est connecté (géré dans AuthProvider)
    logout: () => post("/api/auth/logout"),
};


// api des utilisateurs (/api/utilisateurs) 
// donnees profil : { prenom, nom, genre, dateNaissance, email }  (genre : "FEMME", "HOMME", "AUTRE" ou "NON_PRECISE")

export const utilisateursApi = {
    // utilisateur connecté
    monProfil: () => get("/api/utilisateurs/moi"),
    modifierProfil: (donnees) => put("/api/utilisateurs/moi", donnees),
    modifierPassword: (ancien, nouveau) => patch("/api/utilisateurs/moi/password", { ancien, nouveau }),
    modifierIsInteresse: (isInteresse) => patch("/api/utilisateurs/moi/interesse", { isInteresse }),
    monAdresse: () => get("/api/utilisateurs/moi/adresse"),
    modifierAdresse: (donnees) => put("/api/utilisateurs/moi/adresse", donnees),

    // admin (role : "VISITEUR" ou "ADMIN")
    listerTousAdmin: () => get("/api/utilisateurs/admin/tous"),
    listerParRole: (role) => get(`/api/utilisateurs/admin?role=${encodeURIComponent(role)}`),
    trouver: (idUtilisateur) => get(`/api/utilisateurs/admin/${idUtilisateur}`),
    supprimer: (idUtilisateur) => del(`/api/utilisateurs/admin/${idUtilisateur}`),
    changerRole: (idUtilisateur, role) => patch(`/api/utilisateurs/${idUtilisateur}/role`, { role }),
};


//  api des actualités (/api/actualites) 
// donnees : { titre, contenu, idsIMG }

export const actualitesApi = {
    // public
    listerPubliees: () => get("/api/actualites"),
    trouverPubliee: (idActualite) => get(`/api/actualites/${idActualite}`),

    // admin
    listerToutes: () => get("/api/actualites/admin"),
    trouver: (idActualite) => get(`/api/actualites/admin/${idActualite}`),
    creer: (donnees) => post("/api/actualites", donnees),
    modifier: (idActualite, donnees) => put(`/api/actualites/${idActualite}`, donnees),
    publier: (idActualite) => patch(`/api/actualites/${idActualite}/publier`),
    archiver: (idActualite) => patch(`/api/actualites/${idActualite}/archiver`),
};


//  api des projets (/api/projets) 
// donnees : { titre, contenu, type, lienExterne, idsIMG }

export const projetsApi = {
    // public
    listerPublies: () => get("/api/projets"),
    trouverPublie: (idProjet) => get(`/api/projets/${idProjet}`),

    // admin
    listerTous: () => get("/api/projets/admin"),
    trouver: (idProjet) => get(`/api/projets/admin/${idProjet}`),
    creer: (donnees) => post("/api/projets", donnees),
    modifier: (idProjet, donnees) => put(`/api/projets/${idProjet}`, donnees),
    publier: (idProjet) => patch(`/api/projets/${idProjet}/publier`),
    archiver: (idProjet) => patch(`/api/projets/${idProjet}/archiver`),
    supprimer: (idProjet) => del(`/api/projets/${idProjet}`),
};


//  api des JPO (/api/jpos) 
// donnees : { titre, date }  (date au format "2027-02-14")

export const jposApi = {
    // public
    lister: () => get("/api/jpos"),
    trouver: (idJpo) => get(`/api/jpos/${idJpo}`),

    // admin
    creer: (donnees) => post("/api/jpos", donnees),
    modifier: (idJpo, donnees) => put(`/api/jpos/${idJpo}`, donnees),
    ouvrirInscription: (idJpo) => patch(`/api/jpos/${idJpo}/ouvrir`),
    fermerInscription: (idJpo) => patch(`/api/jpos/${idJpo}/fermer`),
};


//  api des événements (/api/evenements) 
// donnees : { titre, type, debut, fin, description, salle, capaciteMax, idJpo, idsIMG }
// debut et fin au format "2027-02-14"

export const evenementsApi = {
    // public
    lister: () => get("/api/evenements"),
    trouver: (idEvenement) => get(`/api/evenements/${idEvenement}`),
    listerParJpo: (idJpo) => get(`/api/evenements/jpo/${idJpo}`),

    // admin
    creer: (donnees) => post("/api/evenements", donnees),
    modifier: (idEvenement, donnees) => put(`/api/evenements/${idEvenement}`, donnees),
    reprogrammer: (idEvenement, debut, fin) => patch(`/api/evenements/${idEvenement}/reprogrammer`, { debut, fin }),
};


//  api des inscriptions aux JPO (/api/inscriptions-jpo) 

export const inscriptionsJpoApi = {
    // utilisateur connecté
    inscrire: (idJpo) => post(`/api/inscriptions-jpo/jpo/${idJpo}`),
    mesInscriptions: () => get("/api/inscriptions-jpo/moi"),
    annuler: (idInscription) => patch(`/api/inscriptions-jpo/${idInscription}/annuler`), // la sienne, ou n'importe laquelle si admin

    // admin
    listerParJpo: (idJpo) => get(`/api/inscriptions-jpo/jpo/${idJpo}`),
    confirmer: (idInscription) => patch(`/api/inscriptions-jpo/${idInscription}/confirmer`),
};


//  api des inscriptions aux événements (/api/inscriptions-evenement) 

export const inscriptionsEvenementApi = {
    // utilisateur connecté
    inscrire: (idEvenement) => post(`/api/inscriptions-evenement/evenement/${idEvenement}`),
    mesInscriptions: () => get("/api/inscriptions-evenement/moi"),
    annuler: (idInscription) => patch(`/api/inscriptions-evenement/${idInscription}/annuler`), // la sienne, ou n'importe laquelle si admin

    // admin
    listerParEvenement: (idEvenement) => get(`/api/inscriptions-evenement/evenement/${idEvenement}`),
    confirmer: (idInscription) => patch(`/api/inscriptions-evenement/${idInscription}/confirmer`),
    modifierPresence: (idInscription, present) => patch(`/api/inscriptions-evenement/${idInscription}/presence`, { present }),
};


//  api des commentaires (/api/commentaires) 

export const commentairesApi = {
    // public
    listerParEvenement: (idEvenement) => get(`/api/commentaires/evenement/${idEvenement}`),

    // utilisateur connecté
    creer: (contenu, idEvenement) => post("/api/commentaires", { contenu, idEvenement }),
    modifier: (idCommentaire, contenu) => put(`/api/commentaires/${idCommentaire}`, { contenu }),
    supprimer: (idCommentaire) => del(`/api/commentaires/${idCommentaire}`), // le sien, ou n'importe lequel si admin

    // admin
    listerTous: () => get("/api/commentaires/admin"),
    publier: (idCommentaire) => patch(`/api/commentaires/${idCommentaire}/publier`),
    masquer: (idCommentaire) => patch(`/api/commentaires/${idCommentaire}/masquer`),
};


//  api des images (/api/images) 

export const imagesApi = {
    // public
    trouver: (idImage) => get(`/api/images/${idImage}`),
    fichier: (idImage) => `/api/images/${idImage}/fichier`,

    // admin
    creer: (path) => post("/api/images", { path }),
    importer: (fichier) => {
        const donnees = new FormData();
        donnees.append("file", fichier);
        return post("/api/images/upload", donnees);
    },
};
