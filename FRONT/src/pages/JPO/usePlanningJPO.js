// Logique de la page « Programme de la JPO » : choix de la JPO, ses activités et les inscriptions de l'utilisateur.
// const { jpos, jpo, choisirJpo, activites, creneaux, chargement, erreur, inscriptions, inscriptionJpo, inscrireJpo, inscrire, annuler } = usePlanningJPO();

import { useEffect, useState } from "react";
import { useAuth } from "../../session/useAuth";
import { useJpo } from "../../session/useJpo";
import { chargerActivites } from "../../services/activites";
import { inscriptionsEvenementApi, jposApi } from "../../services/api";

/* ---------- Fonctions utilitaires ---------- */

// "2027-02-14" -> Date à midi (midi évite de changer de jour à cause du fuseau horaire)
const dateJpo = (jpo) => new Date(`${jpo.date}T12:00:00`);

// Garde seulement les inscriptions qui n'ont pas été annulées
const sansAnnulees = (liste) => liste.filter((item) => item.statutInscription !== "ANNULEE");

// Regroupe les activités (déjà triées) par créneau horaire
export function grouperParCreneau(evenements) {
  const creneaux = new Map();

  evenements.forEach((evenement) => {
    const cle = `${evenement.debut.getTime()}-${evenement.fin.getTime()}`;
    if (!creneaux.has(cle)) {
      creneaux.set(cle, { cle, debut: evenement.debut, fin: evenement.fin, evenements: [] });
    }
    creneaux.get(cle).evenements.push(evenement);
  });

  return [...creneaux.values()];
}

// capaciteMax à 0 ou absente : pas de limite (même règle que le back)
export function decrirePlaces({ capaciteMax, nbrInscripts }) {
  if (!capaciteMax) return "Places illimitées";
  const restantes = capaciteMax - nbrInscripts;
  if (restantes <= 0) return "Complet";
  if (nbrInscripts === 0) return `${capaciteMax} ${capaciteMax === 1 ? "place" : "places"} au maximum`;
  // Exemple : "29/30 places restantes"
  return `${restantes}/${capaciteMax} ${restantes === 1 ? "place restante" : "places restantes"}`;
}

// Taille du texte de la plaque de salle : plus le nom est long, plus il est petit
export function tailleSalle(salle) {
  if (salle.length <= 4) return "text-4xl sm:text-5xl";
  if (salle.length <= 8) return "text-lg sm:text-2xl";
  return "text-xs sm:text-lg";
}

// JPO ouverte au départ : la prochaine dont les inscriptions sont ouvertes,
// sinon la première ouverte, sinon la première de la liste.
function jpoParDefaut(triees) {
  const aujourdHui = new Date();
  aujourdHui.setHours(0, 0, 0, 0);
  const ouvertes = triees.filter((item) => item.inscriptionPossible);
  return ouvertes.find((item) => dateJpo(item) >= aujourdHui) ?? ouvertes[0] ?? triees[0] ?? null;
}

/* ---------- Hook ---------- */

export default function usePlanningJPO() {
  const { estConnecte } = useAuth();
  // Inscriptions JPO : partagées avec tout le site (page JPO, Mon espace) via JpoProvider
  const { trouverInscription, inscrireJpo } = useJpo();

  const [jpos, setJpos] = useState([]);
  const [jpo, setJpo] = useState(null); // JPO affichée
  const [activites, setActivites] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);

  // Inscriptions aux activités de l'utilisateur connecté (null = pas encore chargées).
  // Chargées une seule fois ici, puis partagées par toutes les activités de la page.
  const [inscriptions, setInscriptions] = useState(null);

  // 1. Liste des JPO, triées par date (ordre du menu déroulant)
  useEffect(() => {
    let ignore = false;
    jposApi
      .lister()
      .then((liste) => {
        if (ignore) return;
        const triees = [...liste].sort((a, b) => dateJpo(a) - dateJpo(b));
        setJpos(triees);
        setJpo(jpoParDefaut(triees));
      })
      .catch((e) => {
        if (ignore) return;
        setErreur(true);
        console.error("Les JPO n’ont pas pu être chargées :", e);
      })
      .finally(() => !ignore && setChargement(false));
    return () => {
      ignore = true;
    };
  }, []);

  // 2. Activités de la JPO affichée (rechargées quand on change de JPO)
  useEffect(() => {
    if (!jpo) return;
    let ignore = false;
    chargerActivites(jpo.idJpo)
      .then((liste) => {
        if (ignore) return;
        setActivites(liste.map((evenement) => ({ ...evenement, salle: evenement.salle || "Lieu à préciser" })));
        setErreur(false);
      })
      .catch((e) => {
        if (ignore) return;
        setErreur(true);
        setActivites([]);
        console.error("Les activités n’ont pas pu être chargées :", e);
      })
      .finally(() => !ignore && setChargement(false));
    return () => {
      ignore = true;
    };
  }, [jpo]);

  // 3. Inscriptions aux activités de l'utilisateur (seulement s'il est connecté)
  useEffect(() => {
    if (!estConnecte) return;
    let ignore = false;
    inscriptionsEvenementApi
      .mesInscriptions()
      .then((liste) => !ignore && setInscriptions(sansAnnulees(liste)))
      .catch(() => {}); // sans ses inscriptions, la page reste utilisable
    return () => {
      ignore = true;
    };
  }, [estConnecte]);

  // Changement de JPO dans le menu déroulant
  function choisirJpo(idJpo) {
    setJpo(jpos.find((item) => item.idJpo === idJpo) ?? null);
  }

  // Inscription à une activité, puis on relit ses inscriptions.
  // En cas d'erreur, l'exception remonte : l'activité affiche le message.
  async function inscrire(evenement) {
    await inscriptionsEvenementApi.inscrire(evenement.idEvenement);
    setInscriptions(sansAnnulees(await inscriptionsEvenementApi.mesInscriptions()));
  }

  // Désinscription d'une activité
  async function annuler(inscription) {
    await inscriptionsEvenementApi.annuler(inscription.idInscriptionEvenement);
    setInscriptions((liste) => liste.filter((item) => item.idEvenement !== inscription.idEvenement));
  }

  return {
    jpos,
    jpo,
    choisirJpo,
    activites,
    creneaux: grouperParCreneau(activites),
    chargement,
    erreur,
    inscriptions,
    inscriptionJpo: jpo ? trouverInscription(jpo.idJpo) : null, // son inscription à la JPO affichée
    inscrireJpo: () => inscrireJpo(jpo.idJpo), // inscription à la JPO affichée
    inscrire,
    annuler,
  };
}
