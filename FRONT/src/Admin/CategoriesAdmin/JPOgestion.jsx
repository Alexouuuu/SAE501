import { useEffect, useState } from "react";
import {
  FaChevronRight,
  FaPlus,
  FaTrash,
  FaEdit,
  FaCalendarAlt,
} from "react-icons/fa";
import {
  evenementsApi,
  inscriptionsEvenementApi,
  inscriptionsJpoApi,
  jposApi,
  utilisateursApi,
} from "../../services/api";

// Formulaires vides : mêmes champs que les DTO attendus par le back.
const JPO_VIDE = { titre: "", date: "", heureDebut: "", heureFin: "", lieu: "" };
const EVENEMENT_VIDE = {
  titre: "",
  type: "Activité",
  debut: "",
  fin: "",
  description: "",
  salle: "",
  capaciteMax: "",
};

const CHAMP =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 " +
  "outline-none focus:border-[#212684] focus:ring-2 focus:ring-[#212684]/20";

/* ---------- Fonctions utilitaires ---------- */

// Remplit un formulaire à partir d'un objet du back (valeur du modèle si le champ est vide).
function remplir(modele, objet) {
  return Object.fromEntries(
    Object.keys(modele).map((cle) => [cle, objet[cle] ?? modele[cle]]),
  );
}

// "2027-02-14T08:00:00Z" -> "09:00" (heure de Paris), pour les champs <input type="time">.
function heureNormalisee(instant) {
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

// Date de la JPO + heure saisie -> date ISO attendue par le back (Instant).
function versIso(date, heure) {
  return new Date(`${date}T${heure}:00`).toISOString();
}

const trierPar = (cle) => (liste) =>
  [...liste].sort((a, b) => new Date(a[cle]) - new Date(b[cle]));
const trierJpos = trierPar("date");
const trierActivites = trierPar("debut");

const sansAnnulees = (liste) =>
  liste.filter((item) => item.statutInscription !== "ANNULEE");

// Remplace dans une liste l'élément qui a le même identifiant.
const remplacer = (liste, cle, nouveau) =>
  liste.map((item) => (item[cle] === nouveau[cle] ? nouveau : item));

const listerJposTriees = () => jposApi.lister().then(trierJpos);

/* ---------- Petits composants d'affichage ---------- */

function Champ({ label, className = "", textarea = false, ...props }) {
  const Balise = textarea ? "textarea" : "input";
  return (
    <label className={`text-sm font-medium ${className}`.trim()}>
      {label}
      <Balise className={CHAMP} {...props} />
    </label>
  );
}

function Onglet({ actif, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "rounded-lg px-4 py-2 text-sm font-semibold " +
        (actif ? "bg-[#212684] text-white" : "text-slate-600 hover:bg-slate-100")
      }
    >
      {children}
    </button>
  );
}

// Une ligne de la liste de présence (JPO ou activité).
function LigneInscrit({ inscription, utilisateur, className, onPresence, onSupprimer }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-4 ${className}`}>
      <div>
        <p className="font-bold text-slate-900">
          {utilisateur
            ? `${utilisateur.prenom} ${utilisateur.nom}`
            : `Utilisateur #${inscription.idUtilisateur}`}
        </p>
        {utilisateur && (
          <p className="text-sm text-slate-600">{utilisateur.email}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={Boolean(inscription.present)}
            onChange={(e) => onPresence(e.target.checked)}
            className="h-4 w-4 accent-[#212684]"
          />
          Présent
        </label>
        <button
          type="button"
          onClick={onSupprimer}
          className="inline-flex items-center gap-1 rounded border border-red-200 px-3 py-1.5 text-sm text-red-700"
        >
          <FaTrash /> Supprimer
        </button>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */

export default function JPOGestion() {
  // Données venant du back
  const [jpos, setJpos] = useState([]);
  const [evenements, setEvenements] = useState([]);
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [inscriptionsJpo, setInscriptionsJpo] = useState([]);
  const [inscriptionsActivite, setInscriptionsActivite] = useState([]);

  // Sélection
  const [jpoSelectionnee, setJpoSelectionnee] = useState(null);
  const [activiteSelectionnee, setActiviteSelectionnee] = useState(null);
  const [ongletPresence, setOngletPresence] = useState("jpo");

  // Formulaires : null = fermé. edition... = objet modifié (null = création).
  const [formJpo, setFormJpo] = useState(null);
  const [editionJpo, setEditionJpo] = useState(null);
  const [formEvenement, setFormEvenement] = useState(null);
  const [editionEvenement, setEditionEvenement] = useState(null);

  // Retours à l'utilisateur
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");

  /* ----- Chargements ----- */
  // Le drapeau "ignore" évite qu'une réponse arrivée en retard
  // (après un changement de sélection) écrase les données affichées.

  // Au chargement : la liste des JPO, et les utilisateurs (pour afficher
  // les noms des inscrits). Deux appels séparés : si l'un échoue, l'autre s'affiche.
  useEffect(() => {
    let ignore = false;
    listerJposTriees()
      .then((liste) => {
        if (ignore) return;
        setJpos(liste);
        setJpoSelectionnee(liste[0] ?? null);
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

  // Quand la JPO change : ses activités et ses inscriptions.
  useEffect(() => {
    if (!jpoSelectionnee) return;
    let ignore = false;
    Promise.all([
      evenementsApi.listerParJpo(jpoSelectionnee.idJpo),
      inscriptionsJpoApi.listerParJpo(jpoSelectionnee.idJpo),
    ])
      .then(([listeActivites, listeInscriptions]) => {
        if (ignore) return;
        setEvenements(listeActivites);
        setInscriptionsJpo(sansAnnulees(listeInscriptions));
        // On garde l'activité sélectionnée si elle existe encore, sinon la première.
        setActiviteSelectionnee(
          (courante) =>
            listeActivites.find(
              (item) => item.idEvenement === courante?.idEvenement,
            ) ??
            listeActivites[0] ??
            null,
        );
      })
      .catch((e) => !ignore && setErreur(e.message));
    return () => {
      ignore = true;
    };
  }, [jpoSelectionnee]);

  // Quand l'activité change : ses inscrits.
  useEffect(() => {
    if (!activiteSelectionnee) return;
    let ignore = false;
    inscriptionsEvenementApi
      .listerParEvenement(activiteSelectionnee.idEvenement)
      .then((liste) => !ignore && setInscriptionsActivite(sansAnnulees(liste)))
      .catch((e) => !ignore && setErreur(e.message));
    return () => {
      ignore = true;
    };
  }, [activiteSelectionnee]);

  /* ----- Outils internes ----- */

  // Lance une action API : efface les anciens messages, affiche le message
  // de succès renvoyé par l'action, ou l'erreur du back.
  async function executer(action) {
    setErreur("");
    setMessage("");
    try {
      const succes = await action();
      if (succes) setMessage(succes);
    } catch (e) {
      setErreur(e.message);
    }
  }

  async function rechargerJpos(idASelectionner) {
    const liste = await listerJposTriees();
    setJpos(liste);
    setJpoSelectionnee(
      liste.find((item) => item.idJpo === idASelectionner) ?? liste[0] ?? null,
    );
  }

  function trouverUtilisateur(idUtilisateur) {
    return utilisateurs.find((u) => u.idUtilisateur === idUtilisateur);
  }

  function nomInscrit(inscription) {
    const utilisateur = trouverUtilisateur(inscription.idUtilisateur);
    return utilisateur ? `${utilisateur.prenom} ${utilisateur.nom}` : "Cette personne";
  }

  // Met à jour un champ d'un formulaire : onChange={majChamp(setFormJpo, "titre")}
  const majChamp = (setForm, cle) => (e) =>
    setForm((form) => ({ ...form, [cle]: e.target.value }));

  /* ----- JPO ----- */

  function choisirJpo(jpo) {
    setJpoSelectionnee(jpo);
    setFormEvenement(null);
    setEditionEvenement(null);
  }

  function ouvrirFormulaireJpo(jpo = null) {
    setEditionJpo(jpo);
    setFormJpo(jpo ? remplir(JPO_VIDE, jpo) : JPO_VIDE);
    setErreur("");
    setMessage("");
  }

  function enregistrerJpo(e) {
    e.preventDefault();
    executer(async () => {
      const donnees = {
        titre: formJpo.titre,
        date: formJpo.date,
        heureDebut: formJpo.heureDebut || null,
        heureFin: formJpo.heureFin || null,
        lieu: formJpo.lieu || null,
      };
      const enregistree = editionJpo
        ? await jposApi.modifier(editionJpo.idJpo, donnees)
        : await jposApi.creer(donnees);
      setFormJpo(null);
      setEditionJpo(null);
      await rechargerJpos(enregistree.idJpo);
      return editionJpo ? "JPO modifiée." : "JPO créée.";
    });
  }

  function supprimerJpo(jpo) {
    if (!window.confirm(`Supprimer la JPO « ${jpo.titre} » et toutes ses activités ?`))
      return;
    executer(async () => {
      await jposApi.supprimer(jpo.idJpo);
      setFormJpo(null);
      await rechargerJpos();
      return "JPO supprimée.";
    });
  }

  function changerInscriptionJpo(jpo) {
    executer(async () => {
      const miseAJour = jpo.inscriptionPossible
        ? await jposApi.fermerInscription(jpo.idJpo)
        : await jposApi.ouvrirInscription(jpo.idJpo);
      setJpos((liste) => remplacer(liste, "idJpo", miseAJour));
      setJpoSelectionnee(miseAJour);
      return miseAJour.inscriptionPossible
        ? "Inscriptions ouvertes."
        : "Inscriptions fermées.";
    });
  }

  /* ----- Activités ----- */

  function ouvrirFormulaireActivite(activite = null) {
    setEditionEvenement(activite);
    setFormEvenement(
      activite
        ? {
            ...remplir(EVENEMENT_VIDE, activite),
            debut: heureNormalisee(activite.debut),
            fin: heureNormalisee(activite.fin),
          }
        : // Nouvelle activité : préremplie avec les horaires de la JPO.
          {
            ...EVENEMENT_VIDE,
            debut: jpoSelectionnee.heureDebut?.slice(0, 5) || "09:00",
            fin: jpoSelectionnee.heureFin?.slice(0, 5) || "10:00",
          },
    );
    setErreur("");
    setMessage("");
  }

  function enregistrerEvenement(e) {
    e.preventDefault();
    // Les heures sont au format "HH:mm" : la comparaison de textes suffit.
    if (formEvenement.fin <= formEvenement.debut) {
      setErreur("L’heure de fin doit être après l’heure de début.");
      return;
    }
    executer(async () => {
      const donnees = {
        titre: formEvenement.titre,
        type: formEvenement.type,
        // L'admin ne choisit que l'heure : le jour est toujours celui de la JPO.
        debut: versIso(jpoSelectionnee.date, formEvenement.debut),
        fin: versIso(jpoSelectionnee.date, formEvenement.fin),
        description: formEvenement.description,
        salle: formEvenement.salle,
        capaciteMax:
          formEvenement.capaciteMax === "" ? null : Number(formEvenement.capaciteMax),
        idJpo: jpoSelectionnee.idJpo,
        idsIMG: editionEvenement?.idsIMG ?? [],
      };

      let enregistre;
      if (editionEvenement) {
        // Le back sépare la modification des infos et celle des horaires.
        await evenementsApi.modifier(editionEvenement.idEvenement, donnees);
        enregistre = await evenementsApi.reprogrammer(
          editionEvenement.idEvenement,
          donnees.debut,
          donnees.fin,
        );
      } else {
        enregistre = await evenementsApi.creer(donnees);
      }

      setEvenements((liste) =>
        trierActivites(
          editionEvenement
            ? remplacer(liste, "idEvenement", enregistre)
            : [...liste, enregistre],
        ),
      );
      setFormEvenement(null);
      setEditionEvenement(null);
      return editionEvenement ? "Activité modifiée." : "Activité créée.";
    });
  }

  function supprimerEvenement(activite) {
    if (!window.confirm(`Supprimer l’activité « ${activite.titre} » ?`)) return;
    executer(async () => {
      await evenementsApi.supprimer(activite.idEvenement);
      const restantes = evenements.filter(
        (item) => item.idEvenement !== activite.idEvenement,
      );
      setEvenements(restantes);
      // Si l'activité supprimée était sélectionnée, on passe à la première restante.
      setActiviteSelectionnee((courante) =>
        courante?.idEvenement === activite.idEvenement
          ? (restantes[0] ?? null)
          : courante,
      );
      setFormEvenement(null);
      return "Activité supprimée.";
    });
  }

  /* ----- Présences ----- */

  function supprimerInscriptionJpo(inscription) {
    const nom = nomInscrit(inscription);
    if (
      !window.confirm(
        `Supprimer l’inscription de ${nom} à cette JPO ? Ses activités seront aussi annulées.`,
      )
    )
      return;
    executer(async () => {
      await inscriptionsJpoApi.annuler(inscription.idInscriptionJpo);
      setInscriptionsJpo((liste) =>
        liste.filter((item) => item.idInscriptionJpo !== inscription.idInscriptionJpo),
      );
      // Le back annule aussi ses activités : on les retire de la liste affichée.
      setInscriptionsActivite((liste) =>
        liste.filter((item) => item.idUtilisateur !== inscription.idUtilisateur),
      );
      return `${nom} a été supprimé des inscriptions à la JPO.`;
    });
  }

  function supprimerInscriptionActivite(inscription) {
    const nom = nomInscrit(inscription);
    if (!window.confirm(`Supprimer l’inscription de ${nom} à cette activité ?`))
      return;
    executer(async () => {
      await inscriptionsEvenementApi.annuler(inscription.idInscriptionEvenement);
      setInscriptionsActivite((liste) =>
        liste.filter(
          (item) => item.idInscriptionEvenement !== inscription.idInscriptionEvenement,
        ),
      );
      return `${nom} a été supprimé de l’activité.`;
    });
  }

  function changerPresenceJpo(inscription, present) {
    executer(async () => {
      const miseAJour = await inscriptionsJpoApi.modifierPresence(
        inscription.idInscriptionJpo,
        present,
      );
      setInscriptionsJpo((liste) => remplacer(liste, "idInscriptionJpo", miseAJour));
    });
  }

  function changerPresenceActivite(inscription, present) {
    executer(async () => {
      const miseAJour = await inscriptionsEvenementApi.modifierPresence(
        inscription.idInscriptionEvenement,
        present,
      );
      setInscriptionsActivite((liste) =>
        remplacer(liste, "idInscriptionEvenement", miseAJour),
      );
    });
  }

  /* ----- Affichage ----- */

  const majJpo = (cle) => majChamp(setFormJpo, cle);
  const majEvenement = (cle) => majChamp(setFormEvenement, cle);

  return (
    <section className="max-w-full">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Gestion des Journées Portes Ouvertes
          </h2>
          <p className="mt-1 text-gray-600">
            Sélectionnez une JPO pour gérer ses activités.
          </p>
        </div>
        <button
          type="button"
          onClick={() => ouvrirFormulaireJpo()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#212684] px-4 py-2.5 font-semibold text-white hover:bg-[#191d65]"
        >
          <FaPlus /> Nouvelle JPO
        </button>
      </div>

      {erreur && (
        <p className="mt-5 rounded-lg bg-red-50 p-3 text-red-700">{erreur}</p>
      )}
      {message && (
        <p className="mt-5 rounded-lg bg-green-50 p-3 text-green-700">{message}</p>
      )}

      {/* Formulaire JPO (création ou modification) */}
      {formJpo && (
        <form
          onSubmit={enregistrerJpo}
          className="mt-5 rounded-xl border border-[#212684]/20 bg-[#212684]/5 p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">
              {editionJpo ? "Modifier la JPO" : "Créer une JPO"}
            </h3>
            <button
              type="button"
              onClick={() => setFormJpo(null)}
              className="text-sm font-semibold text-slate-600 hover:text-slate-900"
            >
              Fermer
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Champ label="Nom" className="sm:col-span-2 lg:col-span-2" required value={formJpo.titre} onChange={majJpo("titre")} />
            <Champ label="Date" type="date" required value={formJpo.date} onChange={majJpo("date")} />
            <Champ label="Lieu" value={formJpo.lieu} onChange={majJpo("lieu")} />
            <Champ label="Début" type="time" value={formJpo.heureDebut} onChange={majJpo("heureDebut")} />
            <Champ label="Fin" type="time" value={formJpo.heureFin} onChange={majJpo("heureFin")} />
          </div>
          <div className="mt-4 flex gap-3">
            <button
              type="submit"
              className="rounded-lg bg-[#212684] px-5 py-2.5 font-semibold text-white"
            >
              {editionJpo ? "Enregistrer" : "Créer"}
            </button>
            <button
              type="button"
              onClick={() => setFormJpo(null)}
              className="rounded-lg border border-slate-300 px-5 py-2.5"
            >
              Annuler
            </button>
          </div>
        </form>
      )}

      {chargement ? (
        <p className="mt-6 text-slate-600">Chargement…</p>
      ) : jpos.length === 0 ? (
        <p className="mt-6 rounded-xl border-2 border-dashed border-slate-200 p-8 text-center text-slate-600">
          Aucune JPO. Cliquez sur « Nouvelle JPO » pour commencer.
        </p>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
          {/* Liste des JPO */}
          <aside className="lg:border-r lg:border-slate-200 lg:pr-5">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              JPO ({jpos.length})
            </p>
            <div className="space-y-2">
              {jpos.map((jpo) => (
                <button
                  key={jpo.idJpo}
                  type="button"
                  onClick={() => choisirJpo(jpo)}
                  className={
                    "w-full rounded-xl border p-4 text-left transition " +
                    (jpoSelectionnee?.idJpo === jpo.idJpo
                      ? "border-[#212684] bg-[#212684]/5 shadow-sm"
                      : "border-slate-200 hover:border-slate-300")
                  }
                >
                  <span className="flex items-start justify-between gap-3">
                    <span>
                      <span className="block font-bold text-slate-900">{jpo.titre}</span>
                      <span className="mt-1 block text-sm text-slate-600">
                        {new Date(`${jpo.date}T12:00:00`).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <span
                        className={`mt-2 block text-xs font-bold ${jpo.inscriptionPossible ? "text-green-700" : "text-slate-500"}`}
                      >
                        {jpo.inscriptionPossible ? "Inscriptions ouvertes" : "Inscriptions fermées"}
                      </span>
                    </span>
                    <FaChevronRight className="mt-1 shrink-0 text-slate-400" />
                  </span>
                </button>
              ))}
            </div>
          </aside>

          {jpoSelectionnee && (
            <div className="min-w-0">
              {/* En-tête de la JPO sélectionnée */}
              <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 p-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#212684]">
                    JPO sélectionnée
                  </p>
                  <h3 className="mt-1 flex items-center gap-2 text-xl font-bold text-slate-900">
                    <FaCalendarAlt /> {jpoSelectionnee.titre}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {jpoSelectionnee.date}
                    {jpoSelectionnee.lieu ? ` — ${jpoSelectionnee.lieu}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => changerInscriptionJpo(jpoSelectionnee)}
                    className={
                      "rounded-lg border px-3 py-2 text-sm font-semibold " +
                      (jpoSelectionnee.inscriptionPossible
                        ? "border-amber-300 text-amber-800"
                        : "border-green-300 text-green-700")
                    }
                  >
                    {jpoSelectionnee.inscriptionPossible ? "Fermer" : "Ouvrir"}
                  </button>
                  <button
                    type="button"
                    onClick={() => ouvrirFormulaireJpo(jpoSelectionnee)}
                    className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm"
                  >
                    <FaEdit /> Modifier
                  </button>
                  <button
                    type="button"
                    onClick={() => supprimerJpo(jpoSelectionnee)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700"
                  >
                    <FaTrash /> Supprimer
                  </button>
                </div>
              </div>

              {/* Activités */}
              <div className="mt-5 flex items-center justify-between">
                <h4 className="text-lg font-bold text-slate-900">
                  Activités ({evenements.length})
                </h4>
                <button
                  type="button"
                  onClick={() => ouvrirFormulaireActivite()}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#212684] px-3 py-2 text-sm font-semibold text-white"
                >
                  <FaPlus /> Ajouter
                </button>
              </div>

              {formEvenement && (
                <form
                  onSubmit={enregistrerEvenement}
                  className="mt-4 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2"
                >
                  <h5 className="text-base font-bold sm:col-span-2">
                    {editionEvenement ? "Modifier l’activité" : "Nouvelle activité"}
                  </h5>
                  <Champ
                    label="Date de la JPO"
                    className="sm:col-span-2"
                    type="date"
                    value={jpoSelectionnee.date}
                    readOnly
                    aria-readonly="true"
                    title="Cette date est automatiquement celle de la JPO sélectionnée"
                  />
                  <Champ label="Nom" required value={formEvenement.titre} onChange={majEvenement("titre")} />
                  <Champ label="Type" required value={formEvenement.type} onChange={majEvenement("type")} />
                  <Champ label="Début" type="time" required value={formEvenement.debut} onChange={majEvenement("debut")} />
                  <Champ label="Fin" type="time" required value={formEvenement.fin} onChange={majEvenement("fin")} />
                  <Champ label="Lieu / salle" required value={formEvenement.salle} onChange={majEvenement("salle")} />
                  <Champ label="Capacité" type="number" min="0" value={formEvenement.capaciteMax} onChange={majEvenement("capaciteMax")} />
                  <Champ
                    label="Description"
                    className="sm:col-span-2"
                    textarea
                    rows="3"
                    value={formEvenement.description}
                    onChange={majEvenement("description")}
                  />
                  <div className="flex gap-3 sm:col-span-2">
                    <button
                      type="submit"
                      className="rounded-lg bg-[#212684] px-5 py-2.5 font-semibold text-white"
                    >
                      {editionEvenement ? "Enregistrer" : "Créer"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormEvenement(null)}
                      className="rounded-lg border px-5 py-2.5"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                {evenements.length === 0 ? (
                  <p className="p-5 text-slate-600">Aucune activité pour cette JPO.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {evenements.map((activite) => (
                      <div
                        key={activite.idEvenement}
                        className="flex flex-wrap items-center justify-between gap-4 p-4"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900">{activite.titre}</p>
                          <p className="mt-1 text-sm text-slate-600">
                            {activite.salle} —{" "}
                            {new Date(activite.debut).toLocaleString("fr-FR", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}{" "}
                            — {activite.nbrInscripts ?? 0}/{activite.capaciteMax || "∞"} inscrits
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setActiviteSelectionnee(activite);
                              setOngletPresence("activite");
                            }}
                            className="rounded border border-[#212684]/30 px-3 py-1.5 text-sm font-semibold text-[#212684]"
                          >
                            Inscriptions
                          </button>
                          <button
                            type="button"
                            onClick={() => ouvrirFormulaireActivite(activite)}
                            className="inline-flex items-center gap-1 rounded border px-3 py-1.5 text-sm"
                          >
                            <FaEdit /> Modifier
                          </button>
                          <button
                            type="button"
                            onClick={() => supprimerEvenement(activite)}
                            className="inline-flex items-center gap-1 rounded border border-red-200 px-3 py-1.5 text-sm text-red-700"
                          >
                            <FaTrash /> Supprimer
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Listes de présence */}
              <section className="mt-6 rounded-xl border border-slate-200">
                <div className="flex gap-2 border-b border-slate-200 p-3">
                  <Onglet actif={ongletPresence === "jpo"} onClick={() => setOngletPresence("jpo")}>
                    Présence JPO ({inscriptionsJpo.length})
                  </Onglet>
                  <Onglet actif={ongletPresence === "activite"} onClick={() => setOngletPresence("activite")}>
                    Présence activité
                  </Onglet>
                </div>

                {ongletPresence === "jpo" ? (
                  inscriptionsJpo.length === 0 ? (
                    <p className="p-5 text-slate-600">Aucune personne inscrite à cette JPO.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {inscriptionsJpo.map((inscription) => (
                        <LigneInscrit
                          key={inscription.idInscriptionJpo}
                          className="p-4"
                          inscription={inscription}
                          utilisateur={trouverUtilisateur(inscription.idUtilisateur)}
                          onPresence={(present) => changerPresenceJpo(inscription, present)}
                          onSupprimer={() => supprimerInscriptionJpo(inscription)}
                        />
                      ))}
                    </div>
                  )
                ) : (
                  <div className="p-4">
                    {evenements.length === 0 ? (
                      <p className="text-slate-600">Aucune activité disponible.</p>
                    ) : (
                      <>
                        <label className="text-sm font-medium">
                          Activité
                          <select
                            className={CHAMP}
                            value={activiteSelectionnee?.idEvenement ?? ""}
                            onChange={(e) =>
                              setActiviteSelectionnee(
                                evenements.find(
                                  (item) => item.idEvenement === Number(e.target.value),
                                ) ?? null,
                              )
                            }
                          >
                            {evenements.map((activite) => (
                              <option key={activite.idEvenement} value={activite.idEvenement}>
                                {activite.titre}
                              </option>
                            ))}
                          </select>
                        </label>

                        {inscriptionsActivite.length === 0 ? (
                          <p className="mt-4 text-slate-600">
                            Aucune personne inscrite à cette activité.
                          </p>
                        ) : (
                          <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
                            {inscriptionsActivite.map((inscription) => (
                              <LigneInscrit
                                key={inscription.idInscriptionEvenement}
                                className="py-4"
                                inscription={inscription}
                                utilisateur={trouverUtilisateur(inscription.idUtilisateur)}
                                onPresence={(present) => changerPresenceActivite(inscription, present)}
                                onSupprimer={() => supprimerInscriptionActivite(inscription)}
                              />
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
