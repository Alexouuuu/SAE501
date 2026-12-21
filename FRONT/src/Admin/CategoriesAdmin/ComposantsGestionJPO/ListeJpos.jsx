import { FaChevronRight } from "react-icons/fa";

// Colonne de gauche : la liste des JPO, cliquer sur une JPO la sélectionne.
export default function ListeJpos({ jpos, idJpoSelectionnee, onChoisir }) {
  return (
    <aside className="lg:border-r lg:border-slate-200 lg:pr-5">
      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
        JPO ({jpos.length})
      </p>
      <div className="space-y-2">
        {jpos.map((jpo) => (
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
    </aside>
  );
}
