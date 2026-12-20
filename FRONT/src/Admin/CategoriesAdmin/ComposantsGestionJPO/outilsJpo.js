// Constantes et petites fonctions utilisées par la page « Gestion des JPO ».

import { jposApi } from "../../../services/api";

// Formulaires vides : mêmes champs que les DTO attendus par le back.
export const JPO_VIDE = { titre: "", date: "", heureDebut: "", heureFin: "", lieu: "" };
export const EVENEMENT_VIDE = {
  titre: "",
  type: "Activité",
  debut: "",
  fin: "",
  description: "",
  salle: "",
  capaciteMax: "",
};

// Identifiant d'une inscription selon la liste de présence ("jpo" ou "activite").
export const CLE_INSCRIPTION = {
  jpo: "idInscriptionJpo",
  activite: "idInscriptionEvenement",
};

export const CHAMP =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 " +
  "outline-none focus:border-[#212684] focus:ring-2 focus:ring-[#212684]/20";

// Remplit un formulaire à partir d'un objet du back (valeur du modèle si le champ est vide).
export function remplir(modele, objet) {
  return Object.fromEntries(
    Object.keys(modele).map((cle) => [cle, objet[cle] ?? modele[cle]]),
  );
}

// "2027-02-14T08:00:00Z" -> "09:00" (heure de Paris), pour les champs <input type="time">.
export function heureNormalisee(instant) {
  if (!instant) return "";
  return new Date(instant)
    .toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Europe/Paris",
    })
    .replace("\u202f", " ")
    .slice(0, 5);
}

// Date de la JPO + heure saisie (heure de Paris) -> date ISO attendue par le back (Instant).
// On ne se fie pas au fuseau du navigateur : on demande le décalage de Paris ce jour-là
// ("GMT+01:00" en hiver, "GMT+02:00" en été).
export function versIso(date, heure) {
  const decalage = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Paris",
    timeZoneName: "longOffset",
  })
    .formatToParts(new Date(`${date}T12:00:00Z`))
    .find((partie) => partie.type === "timeZoneName")
    .value.replace("GMT", "");
  return new Date(`${date}T${heure}:00${decalage || "+00:00"}`).toISOString();
}

const trierPar = (cle) => (liste) =>
  [...liste].sort((a, b) => new Date(a[cle]) - new Date(b[cle]));
export const trierJpos = trierPar("date");
export const trierActivites = trierPar("debut");

export const sansAnnulees = (liste) =>
  liste.filter((item) => item.statutInscription !== "ANNULEE");

// Remplace dans une liste l'élément qui a le même identifiant.
export const remplacer = (liste, cle, nouveau) =>
  liste.map((item) => (item[cle] === nouveau[cle] ? nouveau : item));

export const listerJposTriees = () => jposApi.lister().then(trierJpos);
