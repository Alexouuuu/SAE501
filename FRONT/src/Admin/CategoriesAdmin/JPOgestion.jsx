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

const JPO_VIDE = {
  titre: "",
  date: "",
  heureDebut: "",
  heureFin: "",
  lieu: "",
};
const EVENEMENT_VIDE = {
  titre: "",
  type: "Activité",
  debut: "",
  fin: "",
  description: "",
  salle: "",
  capaciteMax: "",
};

function heureNormalisee(instant) {
  // On récupère seulement HH:mm pour remplir les champs horaires.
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

function heureJpoOuDefaut(heure, defaut) {
  if (!heure) return defaut;
  return heure.slice(0, 5);
}

export default function JPOGestion() {
  const [jpos, setJpos] = useState([]);
  const [jpoSelectionnee, setJpoSelectionnee] = useState(null);
  const [evenements, setEvenements] = useState([]);
  const [formJpo, setFormJpo] = useState(JPO_VIDE);
  const [formEvenement, setFormEvenement] = useState(EVENEMENT_VIDE);
  const [editionJpo, setEditionJpo] = useState(null);
  const [editionEvenement, setEditionEvenement] = useState(null);
  const [modeJpo, setModeJpo] = useState("liste");
  const [modeActivite, setModeActivite] = useState("liste");
  const [ongletPresence, setOngletPresence] = useState("jpo");
  const [activiteSelectionnee, setActiviteSelectionnee] = useState(null);
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [inscriptionsJpo, setInscriptionsJpo] = useState([]);
  const [inscriptionsActivite, setInscriptionsActivite] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");

  async function chargerJpos(selectionId) {
    try {
      const liste = await jposApi.lister();
      const triee = [...liste].sort(
        (a, b) => new Date(a.date) - new Date(b.date),
      );
      setJpos(triee);
      if (selectionId) {
        setJpoSelectionnee(
          triee.find((item) => item.idJpo === selectionId) ?? triee[0] ?? null,
        );
      } else if (
        !jpoSelectionnee ||
        !triee.some((item) => item.idJpo === jpoSelectionnee.idJpo)
      ) {
        setJpoSelectionnee(triee[0] ?? null);
      }
    } catch (e) {
      setErreur(e.message);
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    let ignore = false;
    jposApi
      .lister()
      .then((liste) => {
        if (ignore) return;
        const triee = [...liste].sort(
          (a, b) => new Date(a.date) - new Date(b.date),
        );
        setJpos(triee);
        setJpoSelectionnee(triee[0] ?? null);
      })
      .catch((e) => {
        if (!ignore) setErreur(e.message);
      })
      .finally(() => {
        if (!ignore) setChargement(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!jpoSelectionnee) return;
    let ignore = false;
    evenementsApi
      .listerParJpo(jpoSelectionnee.idJpo)
      .then((liste) => {
        if (!ignore) {
          setEvenements(liste);
          setActiviteSelectionnee((courante) =>
            courante &&
            liste.some((item) => item.idEvenement === courante.idEvenement)
              ? liste.find((item) => item.idEvenement === courante.idEvenement)
              : (liste[0] ?? null),
          );
        }
      })
      .catch((e) => {
        if (!ignore) setErreur(e.message);
      });
    return () => {
      ignore = true;
    };
  }, [jpoSelectionnee]);

  useEffect(() => {
    if (!jpoSelectionnee) return;
    let ignore = false;
    Promise.all([
      inscriptionsJpoApi.listerParJpo(jpoSelectionnee.idJpo),
      utilisateursApi.listerTousAdmin(),
    ])
      .then(([listeInscriptions, listeUtilisateurs]) => {
        if (!ignore) {
          setInscriptionsJpo(
            listeInscriptions.filter(
              (item) => item.statutInscription !== "ANNULEE",
            ),
          );
          setUtilisateurs(listeUtilisateurs);
        }
      })
      .catch((e) => {
        if (!ignore) setErreur(e.message);
      });
    return () => {
      ignore = true;
    };
  }, [jpoSelectionnee]);

  useEffect(() => {
    if (!activiteSelectionnee) return;
    let ignore = false;
    inscriptionsEvenementApi
      .listerParEvenement(activiteSelectionnee.idEvenement)
      .then((liste) => {
        if (!ignore) {
          setInscriptionsActivite(
            liste.filter((item) => item.statutInscription !== "ANNULEE"),
          );
        }
      })
      .catch((e) => {
        if (!ignore) setErreur(e.message);
      });
    return () => {
      ignore = true;
    };
  }, [activiteSelectionnee]);

  function ouvrirFormulaireJpo(jpo = null) {
    setEditionJpo(jpo);
    setModeJpo(jpo ? "edition" : "creation");
    setFormJpo(
      jpo
        ? {
            titre: jpo.titre ?? "",
            date: jpo.date ?? "",
            heureDebut: jpo.heureDebut ?? "",
            heureFin: jpo.heureFin ?? "",
            lieu: jpo.lieu ?? "",
          }
        : JPO_VIDE,
    );
    setErreur("");
    setMessage("");
  }

  function ouvrirFormulaireActivite(activite = null) {
    setEditionEvenement(activite);
    setModeActivite(activite ? "edition" : "creation");
    setFormEvenement(
      activite
        ? {
            titre: activite.titre ?? "",
            type: activite.type ?? "Activité",
            debut: heureNormalisee(activite.debut),
            fin: heureNormalisee(activite.fin),
            description: activite.description ?? "",
            salle: activite.salle ?? "",
            capaciteMax: activite.capaciteMax ?? "",
          }
        : {
            ...EVENEMENT_VIDE,
            debut: heureJpoOuDefaut(jpoSelectionnee?.heureDebut, "09:00"),
            fin: heureJpoOuDefaut(jpoSelectionnee?.heureFin, "10:00"),
          },
    );
    setErreur("");
    setMessage("");
  }

  async function enregistrerJpo(e) {
    e.preventDefault();
    setErreur("");
    setMessage("");
    try {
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
      setMessage(editionJpo ? "JPO modifiée." : "JPO créée.");
      setModeJpo("liste");
      setEditionJpo(null);
      setFormJpo(JPO_VIDE);
      await chargerJpos(enregistree.idJpo);
    } catch (e) {
      setErreur(e.message);
    }
  }

  async function supprimerJpo(jpo) {
    if (
      !window.confirm(
        `Supprimer la JPO « ${jpo.titre} » et toutes ses activités ?`,
      )
    )
      return;
    try {
      await jposApi.supprimer(jpo.idJpo);
      setMessage("JPO supprimée.");
      setModeJpo("liste");
      setJpoSelectionnee(null);
      await chargerJpos();
    } catch (e) {
      setErreur(e.message);
    }
  }

  async function changerInscriptionJpo(jpo) {
    setErreur("");
    setMessage("");
    try {
      const miseAJour = jpo.inscriptionPossible
        ? await jposApi.fermerInscription(jpo.idJpo)
        : await jposApi.ouvrirInscription(jpo.idJpo);
      setJpos((liste) =>
        liste.map((item) =>
          item.idJpo === miseAJour.idJpo ? miseAJour : item,
        ),
      );
      setJpoSelectionnee((courante) =>
        courante?.idJpo === miseAJour.idJpo ? miseAJour : courante,
      );
      setMessage(
        miseAJour.inscriptionPossible
          ? "Inscriptions ouvertes."
          : "Inscriptions fermées.",
      );
    } catch (e) {
      setErreur(e.message);
    }
  }

  function trouverUtilisateur(idUtilisateur) {
    return utilisateurs.find(
      (utilisateur) => utilisateur.idUtilisateur === idUtilisateur,
    );
  }

  async function supprimerInscriptionJpo(inscription) {
    // La confirmation évite de supprimer une inscription par erreur.
    const utilisateur = trouverUtilisateur(inscription.idUtilisateur);
    const nom = utilisateur
      ? `${utilisateur.prenom} ${utilisateur.nom}`
      : "Cette personne";
    if (
      !window.confirm(
        `Supprimer l’inscription de ${nom} à cette JPO ? Ses activités seront aussi annulées.`,
      )
    )
      return;
    setErreur("");
    setMessage("");
    try {
      await inscriptionsJpoApi.annuler(inscription.idInscriptionJpo);
      setInscriptionsJpo((liste) =>
        liste.filter(
          (item) => item.idInscriptionJpo !== inscription.idInscriptionJpo,
        ),
      );
      setMessage(`${nom} a été supprimé des inscriptions à la JPO.`);
    } catch (e) {
      setErreur(e.message);
    }
  }

  async function changerPresenceJpo(inscription, present) {
    // Coche ou décoche la présence de la personne à la JPO.
    try {
      const miseAJour = await inscriptionsJpoApi.modifierPresence(
        inscription.idInscriptionJpo,
        present,
      );
      setInscriptionsJpo((liste) =>
        liste.map((item) =>
          item.idInscriptionJpo === miseAJour.idInscriptionJpo
            ? miseAJour
            : item,
        ),
      );
    } catch (e) {
      setErreur(e.message);
    }
  }

  async function supprimerInscriptionActivite(inscription) {
    const utilisateur = trouverUtilisateur(inscription.idUtilisateur);
    const nom = utilisateur
      ? `${utilisateur.prenom} ${utilisateur.nom}`
      : "Cette personne";
    if (!window.confirm(`Supprimer l’inscription de ${nom} à cette activité ?`))
      return;
    setErreur("");
    setMessage("");
    try {
      await inscriptionsEvenementApi.annuler(
        inscription.idInscriptionEvenement,
      );
      setInscriptionsActivite((liste) =>
        liste.filter(
          (item) =>
            item.idInscriptionEvenement !== inscription.idInscriptionEvenement,
        ),
      );
      setMessage(`${nom} a été supprimé de l’activité.`);
    } catch (e) {
      setErreur(e.message);
    }
  }

  async function changerPresenceActivite(inscription, present) {
    // Met à jour la case de présence pour cette activité.
    try {
      const miseAJour = await inscriptionsEvenementApi.modifierPresence(
        inscription.idInscriptionEvenement,
        present,
      );
      setInscriptionsActivite((liste) =>
        liste.map((item) =>
          item.idInscriptionEvenement === miseAJour.idInscriptionEvenement
            ? miseAJour
            : item,
        ),
      );
    } catch (e) {
      setErreur(e.message);
    }
  }

  async function enregistrerEvenement(e) {
    e.preventDefault();
    if (!jpoSelectionnee) {
      setErreur("Sélectionnez une JPO.");
      return;
    }
    // Vérification simple avant d'envoyer les horaires au back.
    if (!formEvenement.debut || !formEvenement.fin) {
      setErreur("Veuillez renseigner l’heure de début et l’heure de fin.");
      return;
    }
    if (formEvenement.fin <= formEvenement.debut) {
      setErreur("L’heure de fin doit être après l’heure de début.");
      return;
    }
    setErreur("");
    setMessage("");
    try {
      const donnees = {
        titre: formEvenement.titre,
        type: formEvenement.type,
        debut: formEvenement.debut
          ? new Date(
              `${jpoSelectionnee.date}T${formEvenement.debut}:00`,
            ).toISOString()
          : null,
        fin: formEvenement.fin
          ? new Date(
              `${jpoSelectionnee.date}T${formEvenement.fin}:00`,
            ).toISOString()
          : null,
        description: formEvenement.description,
        salle: formEvenement.salle,
        capaciteMax:
          formEvenement.capaciteMax === ""
            ? null
            : Number(formEvenement.capaciteMax),
        idJpo: jpoSelectionnee.idJpo,
        idsIMG: editionEvenement?.idsIMG ?? [],
      };
      const enregistre = editionEvenement
        ? await evenementsApi.modifier(editionEvenement.idEvenement, donnees)
        : await evenementsApi.creer(donnees);
      if (editionEvenement) {
        const reprogramme = await evenementsApi.reprogrammer(
          enregistre.idEvenement,
          donnees.debut,
          donnees.fin,
        );
        setEvenements((liste) =>
          liste.map((item) =>
            item.idEvenement === reprogramme.idEvenement ? reprogramme : item,
          ),
        );
        setMessage("Activité modifiée.");
      } else {
        setEvenements((liste) =>
          [...liste, enregistre].sort(
            (a, b) => new Date(a.debut) - new Date(b.debut),
          ),
        );
        setMessage("Activité créée.");
      }
      setModeActivite("liste");
      setEditionEvenement(null);
      setFormEvenement(EVENEMENT_VIDE);
    } catch (e) {
      setErreur(e.message);
    }
  }

  async function supprimerEvenement(activite) {
    if (!window.confirm(`Supprimer l’activité « ${activite.titre} » ?`)) return;
    try {
      await evenementsApi.supprimer(activite.idEvenement);
      setEvenements((liste) =>
        liste.filter((item) => item.idEvenement !== activite.idEvenement),
      );
      setMessage("Activité supprimée.");
      setModeActivite("liste");
    } catch (e) {
      setErreur(e.message);
    }
  }

  const champ =
    "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 " +
    "outline-none focus:border-[#212684] focus:ring-2 focus:ring-[#212684]/20";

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
        <p className="mt-5 rounded-lg bg-green-50 p-3 text-green-700">
          {message}
        </p>
      )}

      {modeJpo !== "liste" && (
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
              onClick={() => setModeJpo("liste")}
              className="text-sm font-semibold text-slate-600 hover:text-slate-900"
            >
              Fermer
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-sm font-medium sm:col-span-2 lg:col-span-2">
              Nom
              <input
                className={champ}
                required
                value={formJpo.titre}
                onChange={(e) =>
                  setFormJpo({ ...formJpo, titre: e.target.value })
                }
              />
            </label>
            <label className="text-sm font-medium">
              Date
              <input
                type="date"
                className={champ}
                required
                value={formJpo.date}
                onChange={(e) =>
                  setFormJpo({ ...formJpo, date: e.target.value })
                }
              />
            </label>
            <label className="text-sm font-medium">
              Lieu
              <input
                className={champ}
                value={formJpo.lieu}
                onChange={(e) =>
                  setFormJpo({ ...formJpo, lieu: e.target.value })
                }
              />
            </label>
            <label className="text-sm font-medium">
              Début
              <input
                type="time"
                className={champ}
                value={formJpo.heureDebut}
                onChange={(e) =>
                  setFormJpo({ ...formJpo, heureDebut: e.target.value })
                }
              />
            </label>
            <label className="text-sm font-medium">
              Fin
              <input
                type="time"
                className={champ}
                value={formJpo.heureFin}
                onChange={(e) =>
                  setFormJpo({ ...formJpo, heureFin: e.target.value })
                }
              />
            </label>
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
              onClick={() => setModeJpo("liste")}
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
          <aside className="lg:border-r lg:border-slate-200 lg:pr-5">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              JPO ({jpos.length})
            </p>
            <div className="space-y-2">
              {jpos.map((jpo) => (
                <button
                  key={jpo.idJpo}
                  type="button"
                  onClick={() => {
                    setJpoSelectionnee(jpo);
                    setModeActivite("liste");
                    setEditionEvenement(null);
                  }}
                  className={
                    "w-full rounded-xl border p-4 text-left transition " +
                    (jpoSelectionnee?.idJpo === jpo.idJpo
                      ? "border-[#212684] bg-[#212684]/5 shadow-sm"
                      : "border-slate-200 hover:border-slate-300")
                  }
                >
                  <span className="flex items-start justify-between gap-3">
                    <span>
                      <span className="block font-bold text-slate-900">
                        {jpo.titre}
                      </span>
                      <span className="mt-1 block text-sm text-slate-600">
                        {new Date(`${jpo.date}T12:00:00`).toLocaleDateString(
                          "fr-FR",
                          { day: "numeric", month: "short", year: "numeric" },
                        )}
                      </span>
                      <span
                        className={`mt-2 block text-xs font-bold ${jpo.inscriptionPossible ? "text-green-700" : "text-slate-500"}`}
                      >
                        {jpo.inscriptionPossible
                          ? "Inscriptions ouvertes"
                          : "Inscriptions fermées"}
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

              {modeActivite !== "liste" && (
                <form
                  onSubmit={enregistrerEvenement}
                  className="mt-4 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2"
                >
                  <h5 className="text-base font-bold sm:col-span-2">
                    {editionEvenement
                      ? "Modifier l’activité"
                      : "Nouvelle activité"}
                  </h5>
                  <label className="text-sm font-medium sm:col-span-2">
                    Date de la JPO
                    <input
                      type="date"
                      className={champ}
                      value={jpoSelectionnee.date}
                      readOnly
                      aria-readonly="true"
                      title="Cette date est automatiquement celle de la JPO sélectionnée"
                    />
                  </label>
                  <label className="text-sm font-medium">
                    Nom
                    <input
                      className={champ}
                      required
                      value={formEvenement.titre}
                      onChange={(e) =>
                        setFormEvenement({
                          ...formEvenement,
                          titre: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="text-sm font-medium">
                    Type
                    <input
                      className={champ}
                      required
                      value={formEvenement.type}
                      onChange={(e) =>
                        setFormEvenement({
                          ...formEvenement,
                          type: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="text-sm font-medium">
                    Début
                    <input
                      type="time"
                      className={champ}
                      required
                      value={formEvenement.debut}
                      onChange={(e) =>
                        setFormEvenement({
                          ...formEvenement,
                          debut: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="text-sm font-medium">
                    Fin
                    <input
                      type="time"
                      className={champ}
                      required
                      value={formEvenement.fin}
                      onChange={(e) =>
                        setFormEvenement({
                          ...formEvenement,
                          fin: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="text-sm font-medium">
                    Lieu / salle
                    <input
                      className={champ}
                      required
                      value={formEvenement.salle}
                      onChange={(e) =>
                        setFormEvenement({
                          ...formEvenement,
                          salle: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="text-sm font-medium">
                    Capacité
                    <input
                      type="number"
                      min="0"
                      className={champ}
                      value={formEvenement.capaciteMax}
                      onChange={(e) =>
                        setFormEvenement({
                          ...formEvenement,
                          capaciteMax: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="text-sm font-medium sm:col-span-2">
                    Description
                    <textarea
                      rows="3"
                      className={champ}
                      value={formEvenement.description}
                      onChange={(e) =>
                        setFormEvenement({
                          ...formEvenement,
                          description: e.target.value,
                        })
                      }
                    />
                  </label>
                  <div className="flex gap-3 sm:col-span-2">
                    <button
                      type="submit"
                      className="rounded-lg bg-[#212684] px-5 py-2.5 font-semibold text-white"
                    >
                      {editionEvenement ? "Enregistrer" : "Créer"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setModeActivite("liste")}
                      className="rounded-lg border px-5 py-2.5"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                {evenements.length === 0 ? (
                  <p className="p-5 text-slate-600">
                    Aucune activité pour cette JPO.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {evenements.map((activite) => (
                      <div
                        key={activite.idEvenement}
                        className="flex flex-wrap items-center justify-between gap-4 p-4"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900">
                            {activite.titre}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            {activite.salle} —{" "}
                            {new Date(activite.debut).toLocaleString("fr-FR", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}{" "}
                            — {activite.nbrInscripts ?? 0}/
                            {activite.capaciteMax || "∞"} inscrits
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

              <section className="mt-6 rounded-xl border border-slate-200">
                <div className="flex gap-2 border-b border-slate-200 p-3">
                  <button
                    type="button"
                    onClick={() => setOngletPresence("jpo")}
                    className={
                      "rounded-lg px-4 py-2 text-sm font-semibold " +
                      (ongletPresence === "jpo"
                        ? "bg-[#212684] text-white"
                        : "text-slate-600 hover:bg-slate-100")
                    }
                  >
                    Présence JPO ({inscriptionsJpo.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setOngletPresence("activite")}
                    className={
                      "rounded-lg px-4 py-2 text-sm font-semibold " +
                      (ongletPresence === "activite"
                        ? "bg-[#212684] text-white"
                        : "text-slate-600 hover:bg-slate-100")
                    }
                  >
                    Présence activité
                  </button>
                </div>

                {ongletPresence === "jpo" ? (
                  inscriptionsJpo.length === 0 ? (
                    <p className="p-5 text-slate-600">
                      Aucune personne inscrite à cette JPO.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {inscriptionsJpo.map((inscription) => {
                        const utilisateur = trouverUtilisateur(
                          inscription.idUtilisateur,
                        );
                        return (
                          <div
                            key={inscription.idInscriptionJpo}
                            className="flex flex-wrap items-center justify-between gap-4 p-4"
                          >
                            <div>
                              <p className="font-bold text-slate-900">
                                {utilisateur
                                  ? `${utilisateur.prenom} ${utilisateur.nom}`
                                  : `Utilisateur #${inscription.idUtilisateur}`}
                              </p>
                              {utilisateur && (
                                <p className="text-sm text-slate-600">
                                  {utilisateur.email}
                                </p>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
                                <input
                                  type="checkbox"
                                  checked={Boolean(inscription.present)}
                                  onChange={(e) =>
                                    changerPresenceJpo(
                                      inscription,
                                      e.target.checked,
                                    )
                                  }
                                  className="h-4 w-4 accent-[#212684]"
                                />
                                Présent
                              </label>
                              <button
                                type="button"
                                onClick={() =>
                                  supprimerInscriptionJpo(inscription)
                                }
                                className="inline-flex items-center gap-1 rounded border border-red-200 px-3 py-1.5 text-sm text-red-700"
                              >
                                <FaTrash /> Supprimer
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )
                ) : (
                  <div className="p-4">
                    {evenements.length === 0 ? (
                      <p className="text-slate-600">
                        Aucune activité disponible.
                      </p>
                    ) : (
                      <>
                        <label className="text-sm font-medium">
                          Activité
                          <select
                            className={champ}
                            value={activiteSelectionnee?.idEvenement ?? ""}
                            onChange={(e) =>
                              setActiviteSelectionnee(
                                evenements.find(
                                  (item) =>
                                    item.idEvenement === Number(e.target.value),
                                ) ?? null,
                              )
                            }
                          >
                            {evenements.map((activite) => (
                              <option
                                key={activite.idEvenement}
                                value={activite.idEvenement}
                              >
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
                            {inscriptionsActivite.map((inscription) => {
                              const utilisateur = trouverUtilisateur(
                                inscription.idUtilisateur,
                              );
                              return (
                                <div
                                  key={inscription.idInscriptionEvenement}
                                  className="flex flex-wrap items-center justify-between gap-4 py-4"
                                >
                                  <div>
                                    <p className="font-bold text-slate-900">
                                      {utilisateur
                                        ? `${utilisateur.prenom} ${utilisateur.nom}`
                                        : `Utilisateur #${inscription.idUtilisateur}`}
                                    </p>
                                    {utilisateur && (
                                      <p className="text-sm text-slate-600">
                                        {utilisateur.email}
                                      </p>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-3">
                                    <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
                                      <input
                                        type="checkbox"
                                        checked={Boolean(inscription.present)}
                                        onChange={(e) =>
                                          changerPresenceActivite(
                                            inscription,
                                            e.target.checked,
                                          )
                                        }
                                        className="h-4 w-4 accent-[#212684]"
                                      />
                                      Présent
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        supprimerInscriptionActivite(
                                          inscription,
                                        )
                                      }
                                      className="inline-flex items-center gap-1 rounded border border-red-200 px-3 py-1.5 text-sm text-red-700"
                                    >
                                      <FaTrash /> Supprimer
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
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
