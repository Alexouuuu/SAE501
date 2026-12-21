// Constantes et petites fonctions de la page « Gestion des JPO »

import { jposApi } from "../../../services/api";

// Formulaires vides : mêmes champs que les DTO du back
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

// Identifiant d'une inscription selon la liste de présence ("jpo" ou "activite")
export const CLE_INSCRIPTION = {
  jpo: "idInscriptionJpo",
  activite: "idInscriptionEvenement",
};

// Style des champs de formulaire
export const CHAMP =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 " +
  "outline-none focus:border-[#212684] focus:ring-2 focus:ring-[#212684]/20";

// Remplit un formulaire depuis un objet du back (valeur du modèle si absente)
export function remplir(modele, objet) {
  return Object.fromEntries(
    Object.keys(modele).map((cle) => [cle, objet[cle] ?? modele[cle]]),
  );
}

// "2027-02-14T08:00:00Z" -> "09:00" (heure de Paris), pour <input type="time">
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

// Date de la JPO + heure de Paris -> date ISO pour le back (Instant).
// Utilise le décalage de Paris ce jour-là (+01:00 l'hiver, +02:00 l'été),
// pas le fuseau du navigateur.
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

// Tri chronologique
const trierPar = (cle) => (liste) =>
  [...liste].sort((a, b) => new Date(a[cle]) - new Date(b[cle]));
export const trierJpos = trierPar("date");
export const trierActivites = trierPar("debut");

// Inscriptions non annulées
export const sansAnnulees = (liste) =>
  liste.filter((item) => item.statutInscription !== "ANNULEE");

// Remplace dans une liste l'élément qui a le même identifiant
export const remplacer = (liste, cle, nouveau) =>
  liste.map((item) => (item[cle] === nouveau[cle] ? nouveau : item));

export const listerJposTriees = () => jposApi.lister().then(trierJpos);
