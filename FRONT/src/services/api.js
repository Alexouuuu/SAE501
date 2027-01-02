async function requete(chemin, { method = "GET", body } = {}) {
  const corpsFormulaire =
    typeof FormData !== "undefined" && body instanceof FormData;
  const reponse = await fetch(chemin, {
    method,
    headers:
      body !== undefined && !corpsFormulaire
        ? { "Content-Type": "application/json" }
        : {},
    body: corpsFormulaire
      ? body
      : body !== undefined
        ? JSON.stringify(body)
        : undefined,
  });

  // Lu en texte : le corps peut être vide
  const texte = await reponse.text();

  if (!reponse.ok) {
    // Erreur Spring { status, error, message } : on garde le message du back
    let message = `Erreur HTTP ${reponse.status}`;
    try {
      message = JSON.parse(texte).message || message;
    } catch {
      // corps vide ou pas du JSON : on garde le message par défaut
    }
    const erreur = new Error(message);
    erreur.status = reponse.status; // ex. 401 (pas connecté), 403 (pas admin)
    throw erreur;
  }

  return texte ? JSON.parse(texte) : null;
}

const get = (chemin) => requete(chemin);
const post = (chemin, body) => requete(chemin, { method: "POST", body });
const put = (chemin, body) => requete(chemin, { method: "PUT", body });
const patch = (chemin, body) => requete(chemin, { method: "PATCH", body });
const del = (chemin, body) => requete(chemin, { method: "DELETE", body });

// -----------------------------------------------------------------------------

// Authentification (/api/auth)
// register : { nom, prenom, email, password, genre, dateNaissance,
//              adresse, complementAdresse, codePostal, ville, interesseFormation }

export const authApi = {
  register: (donnees) => post("/api/auth/register", donnees),
  login: (email, password) => post("/api/auth/login", { email, password }),
  session: () => get("/api/auth/session"), // 401 si personne n'est connecté
  logout: () => post("/api/auth/logout"),
};

// Utilisateurs (/api/utilisateurs)
// profil : { prenom, nom, genre, dateNaissance, email }
// genre : "FEMME", "HOMME", "AUTRE" ou "NON_PRECISE"

export const utilisateursApi = {
  // utilisateur connecté
  monProfil: () => get("/api/utilisateurs/moi"),
  modifierProfil: (donnees) => put("/api/utilisateurs/moi", donnees),

  modifierPassword: (ancien, nouveau) =>
    patch("/api/utilisateurs/moi/password", { ancien, nouveau }),

  modifierIsInteresse: (isInteresse) =>
    patch("/api/utilisateurs/moi/interesse", { isInteresse }),

  monAdresse: () => get("/api/utilisateurs/moi/adresse"),
  modifierAdresse: (donnees) => put("/api/utilisateurs/moi/adresse", donnees),

  supprimerMonCompte: (password) =>
  del("/api/utilisateurs/moi", { password }),

  // admin (role : "VISITEUR" ou "ADMIN")
  listerTousAdmin: () => get("/api/utilisateurs/admin/tous"),
  listerParRole: (role) =>
    get(`/api/utilisateurs/admin?role=${encodeURIComponent(role)}`),

  trouver: (idUtilisateur) => get(`/api/utilisateurs/admin/${idUtilisateur}`),
  // donnees : profil + adresse + role
  modifierParAdmin: (idUtilisateur, donnees) =>
    put(`/api/utilisateurs/admin/${idUtilisateur}`, donnees),
  
  supprimer: (idUtilisateur) => del(`/api/utilisateurs/admin/${idUtilisateur}`),
  changerRole: (idUtilisateur, role) =>
    patch(`/api/utilisateurs/${idUtilisateur}/role`, { role }),
};

// Actualités (/api/actualites)
// donnees : { titre, contenu, idsIMG }

export const actualitesApi = {
  // public
  listerPubliees: () => get("/api/actualites"),
  trouverPubliee: (idActualite) => get(`/api/actualites/${idActualite}`),

  // admin
  listerToutes: () => get("/api/actualites/admin"),
  trouver: (idActualite) => get(`/api/actualites/admin/${idActualite}`),
  creer: (donnees) => post("/api/actualites", donnees),
  modifier: (idActualite, donnees) =>
    put(`/api/actualites/${idActualite}`, donnees),
  publier: (idActualite) => patch(`/api/actualites/${idActualite}/publier`),
  archiver: (idActualite) => patch(`/api/actualites/${idActualite}/archiver`),
  supprimer: (idActualite) => del(`/api/actualites/${idActualite}`),
};

// Projets (/api/projets)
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

// JPO (/api/jpos)
// donnees : { titre, date }  (date au format "2027-02-14")

export const jposApi = {
  // public
  lister: () => get("/api/jpos"),
  trouver: (idJpo) => get(`/api/jpos/${idJpo}`),

  // admin
  creer: (donnees) => post("/api/jpos", donnees),
  modifier: (idJpo, donnees) => put(`/api/jpos/${idJpo}`, donnees),
  supprimer: (idJpo) => del(`/api/jpos/${idJpo}`),
  ouvrirInscription: (idJpo) => patch(`/api/jpos/${idJpo}/ouvrir`),
  fermerInscription: (idJpo) => patch(`/api/jpos/${idJpo}/fermer`),
};

// Événements = activités des JPO (/api/evenements)
// donnees : { titre, type, debut, fin, description, salle, capaciteMax, idJpo, idsIMG }
// debut et fin : dates ISO (ex. "2027-02-14T08:00:00Z")

export const evenementsApi = {
  // public
  lister: () => get("/api/evenements"),
  trouver: (idEvenement) => get(`/api/evenements/${idEvenement}`),
  listerParJpo: (idJpo) => get(`/api/evenements/jpo/${idJpo}`),

  // admin
  creer: (donnees) => post("/api/evenements", donnees),
  modifier: (idEvenement, donnees) =>
    put(`/api/evenements/${idEvenement}`, donnees),
  supprimer: (idEvenement) => del(`/api/evenements/${idEvenement}`),
};

// Inscriptions aux JPO (/api/inscriptions-jpo)

export const inscriptionsJpoApi = {
  // utilisateur connecté
  inscrire: (idJpo) => post(`/api/inscriptions-jpo/jpo/${idJpo}`),
  mesInscriptions: () => get("/api/inscriptions-jpo/moi"),
  annuler: (idInscription) =>
    patch(`/api/inscriptions-jpo/${idInscription}/annuler`), // la sienne, ou n'importe laquelle si admin

  // admin
  listerParJpo: (idJpo) => get(`/api/inscriptions-jpo/jpo/${idJpo}`),
  confirmer: (idInscription) =>
    patch(`/api/inscriptions-jpo/${idInscription}/confirmer`),
  modifierPresence: (idInscription, present) =>
    patch(`/api/inscriptions-jpo/${idInscription}/presence`, { present }),
};

// Inscriptions aux événements (/api/inscriptions-evenement)

export const inscriptionsEvenementApi = {
  // utilisateur connecté
  inscrire: (idEvenement) =>
    post(`/api/inscriptions-evenement/evenement/${idEvenement}`),
  mesInscriptions: () => get("/api/inscriptions-evenement/moi"),
  annuler: (idInscription) =>
    patch(`/api/inscriptions-evenement/${idInscription}/annuler`), // la sienne, ou n'importe laquelle si admin

  // admin
  listerParEvenement: (idEvenement) =>
    get(`/api/inscriptions-evenement/evenement/${idEvenement}`),
  confirmer: (idInscription) =>
    patch(`/api/inscriptions-evenement/${idInscription}/confirmer`),
  modifierPresence: (idInscription, present) =>
    patch(`/api/inscriptions-evenement/${idInscription}/presence`, { present }),
};

// Commentaires (/api/commentaires)

export const commentairesApi = {
  // public
  listerParEvenement: (idEvenement) =>
    get(`/api/commentaires/evenement/${idEvenement}`),

  // utilisateur connecté
  creer: (contenu, idEvenement) =>
    post("/api/commentaires", { contenu, idEvenement }),
  modifier: (idCommentaire, contenu) =>
    put(`/api/commentaires/${idCommentaire}`, { contenu }),
  supprimer: (idCommentaire) => del(`/api/commentaires/${idCommentaire}`), // le sien, ou n'importe lequel si admin

  // admin
  listerTous: () => get("/api/commentaires/admin"),
  publier: (idCommentaire) =>
    patch(`/api/commentaires/${idCommentaire}/publier`),
  masquer: (idCommentaire) =>
    patch(`/api/commentaires/${idCommentaire}/masquer`),
  supprimerDefinitivement: (idCommentaire) =>
    del(`/api/commentaires/${idCommentaire}/definitif`), // seulement s'il est déjà au statut SUPPRIME
};

// Messages du formulaire de contact (/api/contact)
// donnees : { nom, prenom, email, sujet, message }

export const contactApi = {
  // public (rattaché au compte si l'auteur est connecté)
  envoyer: (donnees) => post("/api/contact", donnees),

  // utilisateur connecté
  mesMessages: () => get("/api/contact/moi"),

  // admin
  listerTous: () => get("/api/contact/admin"),
  marquerLu: (idMessage) => patch(`/api/contact/${idMessage}/lire`),
  marquerNonLu: (idMessage) => patch(`/api/contact/${idMessage}/non-lu`),
  // refusé (409) si l'auteur n'a pas de compte
  repondre: (idMessage, reponse) =>
    put(`/api/contact/${idMessage}/reponse`, { reponse }),
  supprimer: (idMessage) => del(`/api/contact/${idMessage}`),
};

// Statistiques agrégées pour la page admin (/api/stats)
export const statsApi = {
  admin: () => get("/api/stats/admin"),
};

// Images (/api/images)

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
  // 409 si l'image est encore utilisée (projet, actualité ou activité)
  supprimer: (idImage) => del(`/api/images/${idImage}`),
};

// Sondage de satisfaction (/api/sondage)

export const sondageApi = {
  questions: () => get("/api/sondage/questions"),

  // jeton = code du lien reçu par mail
  lien: (jeton) => get(`/api/sondage/lien/${encodeURIComponent(jeton)}`),
  repondre: (jeton, reponses) => post("/api/sondage", { jeton, reponses }),

  // admin : sans idJpo = toutes les JPO
  resultats: (idJpo) =>
    get(idJpo ? `/api/sondage/admin?idJpo=${idJpo}` : "/api/sondage/admin"),
};
