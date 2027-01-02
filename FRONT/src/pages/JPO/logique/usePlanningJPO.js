// Logique de la page « Programme de la JPO »

import { useEffect, useState } from "react";
import { useAuth } from "../../../session/logique/useAuth";
import { useJpo } from "../../../session/logique/useJpo";
import { chargerActivites } from "../../../services/activites";
import { inscriptionsEvenementApi, jposApi } from "../../../services/api";

// "2027-02-14" -> Date à midi (évite un changement de jour dû au fuseau)
const dateJpo = (jpo) => new Date(`${jpo.date}T12:00:00`);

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

// Plus le nom de la salle est long, plus le texte est petit
export function tailleSalle(salle) {
  if (salle.length <= 4) return "text-4xl sm:text-5xl";
  if (salle.length <= 8) return "text-lg sm:text-2xl";
  return "text-xs sm:text-lg";
}

// Prochaine JPO aux inscriptions ouvertes, sinon la première ouverte, sinon la première
function jpoParDefaut(triees) {
  const aujourdHui = new Date();
  aujourdHui.setHours(0, 0, 0, 0);
  const ouvertes = triees.filter((item) => item.inscriptionPossible);
  return ouvertes.find((item) => dateJpo(item) >= aujourdHui) ?? ouvertes[0] ?? triees[0] ?? null;
}

export default function usePlanningJPO() {
  const { estConnecte } = useAuth();
  const { trouverInscription, inscrireJpo } = useJpo();

  const [jpos, setJpos] = useState([]);
  const [jpo, setJpo] = useState(null);
  const [activites, setActivites] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(false);
  const [inscriptions, setInscriptions] = useState(null); // null : pas encore chargées

  // Liste des JPO, triées par date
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

  // Activités de la JPO affichée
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

  // Inscriptions de l'utilisateur aux activités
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

  function choisirJpo(idJpo) {
    setJpo(jpos.find((item) => item.idJpo === idJpo) ?? null);
  }

  // Une erreur remonte à l'activité, qui affiche le message
  async function inscrire(evenement) {
    await inscriptionsEvenementApi.inscrire(evenement.idEvenement);
    setInscriptions(sansAnnulees(await inscriptionsEvenementApi.mesInscriptions()));
  }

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
    inscriptionJpo: jpo ? trouverInscription(jpo.idJpo) : null,
    inscrireJpo: () => inscrireJpo(jpo.idJpo),
    inscrire,
    annuler,
  };
}
