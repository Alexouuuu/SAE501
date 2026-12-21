import LigneInscrit from "./LigneInscrit";
import { CHAMP, CLE_INSCRIPTION } from "./outilsJpo";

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
  const lignes = (type, className) =>
    inscriptions[type].map((inscription) => (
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
          <div className="divide-y divide-slate-100">{lignes("jpo", "p-4")}</div>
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
                <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
                  {lignes("activite", "py-4")}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
