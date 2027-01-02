// Logique de la page « Gestion des JPO »

import { useEffect, useState } from "react";
import { useConfirmation } from "../../../composants/logique/useConfirmation";

import {
  evenementsApi,
  imagesApi,
  inscriptionsEvenementApi,
  inscriptionsJpoApi,
  jposApi,
  utilisateursApi,
} from "../../../services/api";

import { useJpo } from "../../../session/logique/useJpo";

import {
  CLE_INSCRIPTION,
  listerJposTriees,
  remplacer,
  sansAnnulees,
  trierActivites,
  versIso,
} from "./outilsJpo";

// Les deux listes de présence marchent pareil, seule l'API change
const API_INSCRIPTIONS = {
  jpo: inscriptionsJpoApi,
  activite: inscriptionsEvenementApi,
};

export default function useGestionJpo() {
  const confirmer = useConfirmation();
  // Relue après chaque changement, pour mettre à jour la page JPO et la navbar
  const { rechargerJpo } = useJpo();

  const [jpos, setJpos] = useState([]);
  const [evenements, setEvenements] = useState([]);
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [inscriptions, setInscriptions] = useState({ jpo: [], activite: [] });

  // Seulement les ids : les objets sont relus dans les listes, donc toujours à jour
  const [idJpo, setIdJpo] = useState(null);
  const [idActivite, setIdActivite] = useState(null);
  const jpoSelectionnee = jpos.find((jpo) => jpo.idJpo === idJpo) ?? null;

  // Formulaires : null = fermé, sinon { jpo } ou { activite } (null = création)
  const [formJpo, setFormJpo] = useState(null);
  const [formActivite, setFormActivite] = useState(null);

  const [chargement, setChargement] = useState(true);
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");

  /* ----- Chargements ----- */
  // « ignore » empêche une réponse en retard d'écraser l'affichage.

  // Deux appels séparés : si l'un échoue, l'autre s'affiche quand même
  useEffect(() => {
    let ignore = false;
    listerJposTriees()
      .then((liste) => {
        if (ignore) return;
        setJpos(liste);
        setIdJpo(liste[0]?.idJpo ?? null);
      })
      .catch((e) => !ignore && setErreur(e.message))
      .finally(() => !ignore && setChargement(false));

    utilisateursApi
      .listerTousAdmin()
      .then((liste) => !ignore && setUtilisateurs(liste))
      .catch((e) => !ignore && setErreur(e.message));

    return () => {
      ignore = true;
    };
  }, []);

  // Activités et inscriptions de la JPO choisie
  useEffect(() => {
    if (!idJpo) return;
    let ignore = false;
    Promise.all([
      evenementsApi.listerParJpo(idJpo),
      inscriptionsJpoApi.listerParJpo(idJpo),
    ])
      .then(([listeActivites, listeInscriptions]) => {
        if (ignore) return;
        setEvenements(listeActivites);
        setInscriptions((i) => ({ ...i, jpo: sansAnnulees(listeInscriptions) }));
        setIdActivite(listeActivites[0]?.idEvenement ?? null);
      })
      .catch((e) => !ignore && setErreur(e.message));
    return () => {
      ignore = true;
    };
  }, [idJpo]);

  // Inscrits de l'activité choisie
  useEffect(() => {
    if (!idActivite) return;
    let ignore = false;
    inscriptionsEvenementApi
      .listerParEvenement(idActivite)
      .then((liste) => !ignore && setInscriptions((i) => ({ ...i, activite: sansAnnulees(liste) })))
      .catch((e) => !ignore && setErreur(e.message));
    return () => {
      ignore = true;
    };
  }, [idActivite]);

  /* ----- Outils internes ----- */

  function effacerMessages() {
    setErreur("");
    setMessage("");
  }

  // L'action renvoie le message de succès à afficher
  async function executer(action) {
    effacerMessages();
    setEnvoi(true);
    try {
      const succes = await action();
      if (succes) setMessage(succes);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setEnvoi(false);
    }
  }

  // Sélectionne idASelectionner, sinon la première JPO
  async function rechargerJpos(idASelectionner) {
    rechargerJpo();
    const liste = await listerJposTriees();
    setJpos(liste);
    setIdJpo(
      liste.some((jpo) => jpo.idJpo === idASelectionner)
        ? idASelectionner
        : (liste[0]?.idJpo ?? null),
    );
  }

  async function rechargerActivites() {
    setEvenements(await evenementsApi.listerParJpo(idJpo));
  }

  function trouverUtilisateur(idUtilisateur) {
    return utilisateurs.find((u) => u.idUtilisateur === idUtilisateur);
  }

  function nomInscrit(inscription) {
    const utilisateur = trouverUtilisateur(inscription.idUtilisateur);
    return utilisateur ? `${utilisateur.prenom} ${utilisateur.nom}` : "Cette personne";
  }

  // type : "jpo" ou "activite"
  const majInscriptions = (type, modifier) =>
    setInscriptions((i) => ({ ...i, [type]: modifier(i[type]) }));

  /* ----- JPO ----- */

  function choisirJpo(id) {
    setIdJpo(id);
    setFormActivite(null);
  }

  function ouvrirFormJpo(jpo = null) {
    setFormJpo({ jpo });
    effacerMessages();
  }

  function enregistrerJpo(donnees) {
    const edition = formJpo.jpo;
    executer(async () => {
      const enregistree = edition
        ? await jposApi.modifier(edition.idJpo, donnees)
        : await jposApi.creer(donnees);
      setFormJpo(null);
      await rechargerJpos(enregistree.idJpo);
      // Changer la date d'une JPO déplace aussi ses activités côté back
      if (edition && edition.idJpo === idJpo) await rechargerActivites();
      return edition ? "JPO modifiée." : "JPO créée.";
    });
  }

  async function supprimerJpo(jpo) {
    const ok = await confirmer({
      titre: "Supprimer la JPO",
      message: `Supprimer la JPO « ${jpo.titre} » et toutes ses activités ?`,
      libelleConfirmer: "Supprimer",
    });
    if (!ok) return;
    executer(async () => {
      await jposApi.supprimer(jpo.idJpo);
      setFormJpo(null);
      await rechargerJpos();
      return "JPO supprimée.";
    });
  }

  function basculerInscriptionJpo(jpo) {
    executer(async () => {
      const miseAJour = jpo.inscriptionPossible
        ? await jposApi.fermerInscription(jpo.idJpo)
        : await jposApi.ouvrirInscription(jpo.idJpo);
      setJpos((liste) => remplacer(liste, "idJpo", miseAJour));
      rechargerJpo();
      return miseAJour.inscriptionPossible
        ? "Inscriptions ouvertes."
        : "Inscriptions fermées.";
    });
  }

  /* ----- Activités ----- */

  function ouvrirFormActivite(activite = null) {
    setFormActivite({ activite });
    effacerMessages();
  }

  // idsImages : images gardées ; photos : nouveaux fichiers à envoyer
  function enregistrerActivite(valeurs, images = { idsImages: [], photos: [] }) {
    // Heures au format "HH:mm" : la comparaison de textes suffit
    if (valeurs.fin <= valeurs.debut) {
      setErreur("L’heure de fin doit être après l’heure de début.");
      return;
    }

    const edition = formActivite.activite;
    executer(async () => {
      // Photos envoyées d'abord, pour récupérer leurs ids
      const idsNouvelles = [];
      let enregistree;
      try {
        for (const photo of images.photos) {
          idsNouvelles.push((await imagesApi.importer(photo)).idIMG);
        }

        const donnees = {
          titre: valeurs.titre,
          type: valeurs.type,
          // L'admin ne choisit que l'heure : le jour est celui de la JPO
          debut: versIso(jpoSelectionnee.date, valeurs.debut),
          fin: versIso(jpoSelectionnee.date, valeurs.fin),
          description: valeurs.description,
          salle: valeurs.salle,
          capaciteMax: valeurs.capaciteMax === "" ? null : Number(valeurs.capaciteMax),
          idJpo: jpoSelectionnee.idJpo,
          idsIMG: [...images.idsImages, ...idsNouvelles],
        };

        // Les images retirées de l'activité sont supprimées par le back
        enregistree = edition
          ? await evenementsApi.modifier(edition.idEvenement, donnees)
          : await evenementsApi.creer(donnees);
      } catch (e) {
        // Échec : on supprime les photos déjà envoyées
        await Promise.allSettled(idsNouvelles.map((idImage) => imagesApi.supprimer(idImage)));
        throw e;
      }

      setEvenements((liste) =>
        trierActivites(
          edition ? remplacer(liste, "idEvenement", enregistree) : [...liste, enregistree],
        ),
      );
      setFormActivite(null);
      return edition ? "Activité modifiée." : "Activité créée.";
    });
  }

  async function supprimerActivite(activite) {
    const ok = await confirmer({
      titre: "Supprimer l’activité",
      message: `Supprimer l’activité « ${activite.titre} » ?`,
      libelleConfirmer: "Supprimer",
    });
    if (!ok) return;
    executer(async () => {
      await evenementsApi.supprimer(activite.idEvenement);
      const restantes = evenements.filter(
        (item) => item.idEvenement !== activite.idEvenement,
      );
      setEvenements(restantes);

      if (idActivite === activite.idEvenement) {
        setIdActivite(restantes[0]?.idEvenement ?? null);
      }
      setFormActivite(null);
      return "Activité supprimée.";
    });
  }

  /* ----- Présences et confirmations ----- */

  function confirmerInscription(type, inscription) {
    const cle = CLE_INSCRIPTION[type];
    executer(async () => {
      const miseAJour = await API_INSCRIPTIONS[type].confirmer(inscription[cle]);
      majInscriptions(type, (liste) => remplacer(liste, cle, miseAJour));
      return `Inscription de ${nomInscrit(inscription)} confirmée.`;
    });
  }

  function changerPresence(type, inscription, present) {
    const cle = CLE_INSCRIPTION[type];
    executer(async () => {
      const miseAJour = await API_INSCRIPTIONS[type].modifierPresence(inscription[cle], present);
      majInscriptions(type, (liste) => remplacer(liste, cle, miseAJour));
    });
  }

  async function supprimerInscription(type, inscription) {
    const cle = CLE_INSCRIPTION[type];
    const nom = nomInscrit(inscription);
    const question =
      type === "jpo"
        ? `Supprimer l’inscription de ${nom} à cette JPO ? Ses activités seront aussi annulées.`
        : `Supprimer l’inscription de ${nom} à cette activité ?`;
    const ok = await confirmer({ titre: "Supprimer l’inscription", message: question, libelleConfirmer: "Supprimer" });
    if (!ok) return;

    executer(async () => {
      await API_INSCRIPTIONS[type].annuler(inscription[cle]);
      majInscriptions(type, (liste) => liste.filter((item) => item[cle] !== inscription[cle]));
      // Le back annule aussi ses inscriptions aux activités
      if (type === "jpo") {
        majInscriptions("activite", (liste) =>
          liste.filter((item) => item.idUtilisateur !== inscription.idUtilisateur),
        );
      }
      await rechargerActivites(); // met à jour les compteurs d'inscrits
      return type === "jpo"
        ? `${nom} a été supprimé des inscriptions à la JPO.`
        : `${nom} a été supprimé de l’activité.`;
    });
  }

  return {
    // données
    jpos,
    evenements,
    inscriptions,
    jpoSelectionnee,
    idActivite,
    trouverUtilisateur,

    // retours
    chargement,
    envoi,
    message,
    erreur,

    // JPO
    choisirJpo,
    formJpo,
    ouvrirFormJpo,
    fermerFormJpo: () => setFormJpo(null),
    enregistrerJpo,
    supprimerJpo,
    basculerInscriptionJpo,

    // activités
    choisirActivite: setIdActivite,
    formActivite,
    ouvrirFormActivite,
    fermerFormActivite: () => setFormActivite(null),
    enregistrerActivite,
    supprimerActivite,

    // inscriptions
    confirmerInscription,
    changerPresence,
    supprimerInscription,
  };
}
