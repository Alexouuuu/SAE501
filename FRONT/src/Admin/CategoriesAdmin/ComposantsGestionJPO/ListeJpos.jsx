import { useState } from "react";
import { FaChevronRight } from "react-icons/fa";
import Pagination from "../../../composants/listes/pagination";

// Nombre de JPO affichées par page dans la colonne de gauche.
const JPOS_PAR_PAGE = 5;

// Colonne de gauche : la liste des JPO, cliquer sur une JPO la sélectionne.
export default function ListeJpos({ jpos, idJpoSelectionnee, onChoisir }) {
  // Page choisie avec les boutons, et la JPO sélectionnée à ce moment-là.
  const [choix, setChoix] = useState({ page: null, idJpo: idJpoSelectionnee });

  const totalPages = Math.ceil(jpos.length / JPOS_PAR_PAGE);
  // Page qui contient la JPO sélectionnée (ex. une JPO qu'on vient de créer)
  const pageSelection = Math.floor(Math.max(jpos.findIndex((jpo) => jpo.idJpo === idJpoSelectionnee), 0) / JPOS_PAR_PAGE) + 1;
  // Tant que la sélection n'a pas changé, on garde la page choisie ; sinon on affiche celle de la sélection.
  // Math.min : jamais au-delà de la dernière page (après une suppression par exemple).
  const page = Math.min(
    choix.page && choix.idJpo === idJpoSelectionnee ? choix.page : pageSelection,
    Math.max(totalPages, 1),
  );
  // Exemple : page 2 -> JPO 6 à 10 (index 5 à 9).
  const jposPage = jpos.slice((page - 1) * JPOS_PAR_PAGE, page * JPOS_PAR_PAGE);

  return (
    <aside className="lg:border-r lg:border-slate-200 lg:pr-5">
      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
        JPO ({jpos.length})
      </p>
      <div className="space-y-2">
        {jposPage.map((jpo) => (
          <button
            key={jpo.idJpo}
            type="button"
            onClick={() => onChoisir(jpo.idJpo)}
            className={
              "cursor-pointer w-full rounded-xl border p-4 text-left transition " +
              (idJpoSelectionnee === jpo.idJpo
                ? "border-[#212684] bg-white shadow-sm" // sélectionnée : fond blanc comme les autres, bordure bleue
                : "border-slate-200 bg-white hover:border-slate-300")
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

      {/* Boutons de pagination (cachés automatiquement s'il n'y a qu'une page) ;
          flex-wrap : la colonne est étroite, les boutons passent à la ligne si besoin */}
      <Pagination
        page={page}
        totalPages={totalPages}
        onChange={(nouvellePage) => setChoix({ page: nouvellePage, idJpo: idJpoSelectionnee })}
        className="mt-4 flex-wrap"
      />
    </aside>
  );
}
