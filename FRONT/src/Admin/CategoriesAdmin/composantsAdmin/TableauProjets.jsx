import { FaArchive, FaEdit, FaTrash } from "react-icons/fa";
import { LIBELLES_TYPE, typesDuProjet } from "../../../services/projets";
import { BOUTON_TABLEAU, COULEURS_BOUTON } from "./boutonsTableau";

const LIBELLES_STATUT = {
    BROUILLON: "Brouillon",
    PUBLIE: "Publié",
    ARCHIVE: "Archivé",
};

const COLONNES = ["Projet", "Catégorie", "Date", "Statut", "Élèves / description"];
const celluleClassName = "whitespace-nowrap px-4 py-3";

// Tableau des projets et de leurs actions (modifier, publier / archiver, supprimer)
export default function TableauProjets({ projets, occupe, onModifier, onChangerStatut, onSupprimer }) {
    return (
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                    <tr>
                        {COLONNES.map((colonne) => (
                            <th key={colonne} className={celluleClassName}>{colonne}</th>
                        ))}
                        <th className={`${celluleClassName} text-right`}>Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                    {projets.map((projet) => (
                        <tr key={projet.idProjet} className="align-middle text-slate-700">
                            <td className="min-w-52 px-4 py-3">
                                <p className="font-semibold text-slate-900">{projet.titre}</p>
                                {projet.lienExterne && (
                                    <a
                                        href={projet.lienExterne}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-1 block max-w-64 truncate text-blue-700 underline"
                                    >
                                        {projet.lienExterne}
                                    </a>
                                )}
                            </td>
                            <td className={celluleClassName}>
                                {typesDuProjet(projet).map((type) => LIBELLES_TYPE[type] ?? type).join(", ") || "—"}
                            </td>
                            <td className={celluleClassName}>{projet.datePublication?.slice(0, 10) ?? "—"}</td>
                            <td className={celluleClassName}>{LIBELLES_STATUT[projet.statutProjet] ?? projet.statutProjet}</td>
                            <td className="min-w-56 max-w-sm px-4 py-3">{projet.contenu || "—"}</td>
                            <td className="min-w-56 px-4 py-3">
                                <div className="flex flex-wrap justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => onModifier(projet)}
                                        className={`${BOUTON_TABLEAU} ${COULEURS_BOUTON.bleu}`}
                                    >
                                        <FaEdit aria-hidden="true" />
                                        Modifier
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onChangerStatut(projet)}
                                        disabled={occupe}
                                        // Archiver en gris, Publier en vert
                                        className={`${BOUTON_TABLEAU} ${projet.statutProjet === "PUBLIE" ? COULEURS_BOUTON.gris : COULEURS_BOUTON.vert}`}
                                    >
                                        <FaArchive aria-hidden="true" />
                                        {projet.statutProjet === "PUBLIE" ? "Archiver" : "Publier"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onSupprimer(projet)}
                                        disabled={occupe}
                                        className={`${BOUTON_TABLEAU} ${COULEURS_BOUTON.rouge}`}
                                    >
                                        <FaTrash aria-hidden="true" />
                                        Supprimer
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
