import { useState } from "react";
import Pagination from "../../../composants/listes/pagination";
import LigneInscrit from "./LigneInscrit";
import { CHAMP, CLE_INSCRIPTION } from "./outilsJpo";

// Nombre de personnes affichées par page dans une liste de présence.
const INSCRITS_PAR_PAGE = 10;

function Onglet({ actif, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold " +
        (actif ? "bg-[#212684] text-white" : "text-slate-600 hover:bg-slate-100")
      }
    >
      {children}
    </button>
  );
}

// Listes de présence en deux onglets : inscrits à la JPO, et inscrits à une activité.
// type = "jpo" ou "activite" : il est renvoyé aux actions pour savoir quelle liste modifier.
export default function ListesPresence({
  onglet,
  onChangerOnglet,
  inscriptions,
  activites,
  idActivite,
  onChoisirActivite,
  trouverUtilisateur,
  onConfirmer,
  onPresence,
  onSupprimer,
}) {
  // Page affichée pour chaque onglet (commence à 1) : chaque onglet garde sa propre page.
  // Pour l'onglet activité, on retient aussi l'activité à laquelle cette page correspond.
  const [pages, setPages] = useState({ jpo: 1, activite: 1, idActivite });

  // Change la page d'un seul onglet, sans toucher à l'autre
  // (sauf la page activité, remise à 1 si elle concernait une autre activité).
  function changerPage(type, page) {
    setPages((anciennes) => ({
      jpo: anciennes.jpo,
      activite: anciennes.idActivite === idActivite ? anciennes.activite : 1,
      idActivite,
      [type]: page,
    }));
  }

  // Page enregistrée pour une liste. Si une autre activité a été choisie depuis
  // (menu déroulant ou bouton « Inscriptions » d'une activité), on repart de la page 1.
  function pageEnregistree(type) {
    if (type === "activite" && pages.idActivite !== idActivite) return 1;
    return pages[type];
  }

  // Nombre de pages d'une liste, et page courante bornée à la dernière page qui existe
  // (utile quand on supprime le dernier inscrit de la dernière page).
  function pagination(type) {
    const totalPages = Math.ceil(inscriptions[type].length / INSCRITS_PAR_PAGE);
    const page = Math.min(pageEnregistree(type), Math.max(totalPages, 1));
    return { page, totalPages };
  }

  // Lignes de la page courante. Exemple : page 2 -> inscrits 11 à 20 (index 10 à 19).
  const lignes = (type, className) => {
    const { page } = pagination(type);
    return inscriptions[type]
      .slice((page - 1) * INSCRITS_PAR_PAGE, page * INSCRITS_PAR_PAGE)
      .map((inscription) => (
      <LigneInscrit
        key={inscription[CLE_INSCRIPTION[type]]}
        className={className}
        inscription={inscription}
        utilisateur={trouverUtilisateur(inscription.idUtilisateur)}
        onConfirmer={() => onConfirmer(type, inscription)}
        onPresence={(present) => onPresence(type, inscription, present)}
        onSupprimer={() => onSupprimer(type, inscription)}
      />
    ));
  };

  // Boutons de pagination d'une liste (cachés automatiquement s'il n'y a qu'une page)
  const boutonsPages = (type, className) => (
    <Pagination
      {...pagination(type)}
      onChange={(page) => changerPage(type, page)}
      className={className}
    />
  );

  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-white">
      <div className="flex gap-2 border-b border-slate-200 p-3">
        <Onglet actif={onglet === "jpo"} onClick={() => onChangerOnglet("jpo")}>
          Présence JPO ({inscriptions.jpo.length})
        </Onglet>
        <Onglet actif={onglet === "activite"} onClick={() => onChangerOnglet("activite")}>
          Présence activité
        </Onglet>
      </div>

      {onglet === "jpo" ? (
        inscriptions.jpo.length === 0 ? (
          <p className="p-5 text-slate-600">Aucune personne inscrite à cette JPO.</p>
        ) : (
          <>
            <div className="divide-y divide-slate-100">{lignes("jpo", "p-4")}</div>
            {boutonsPages("jpo", "border-t border-slate-100 p-4")}
          </>
        )
      ) : (
        <div className="p-4">
          {activites.length === 0 ? (
            <p className="text-slate-600">Aucune activité disponible.</p>
          ) : (
            <>
              <label className="text-sm font-medium">
                Activité
                <select
                  className={CHAMP}
                  value={idActivite ?? ""}
                  onChange={(e) => onChoisirActivite(Number(e.target.value))}
                >
                  {activites.map((activite) => (
                    <option key={activite.idEvenement} value={activite.idEvenement}>
                      {activite.titre}
                    </option>
                  ))}
                </select>
              </label>

              {inscriptions.activite.length === 0 ? (
                <p className="mt-4 text-slate-600">Aucune personne inscrite à cette activité.</p>
              ) : (
                <>
                  <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
                    {lignes("activite", "py-4")}
                  </div>
                  {boutonsPages("activite", "border-t border-slate-100 pt-4")}
                </>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
