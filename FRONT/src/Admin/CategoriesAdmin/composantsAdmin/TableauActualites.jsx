// témi kergastel
import { Link } from "react-router-dom";
import { FaArchive, FaCheck, FaEdit, FaTrash } from "react-icons/fa";
import Bouton from "../../../composants/boutons/Bouton";

const STATUTS = {
    BROUILLON: { libelle: "Brouillon", className: "bg-amber-50 text-amber-800" },
    PUBLIE: { libelle: "Publiée", className: "bg-green-50 text-green-800" },
    ARCHIVE: { libelle: "Archivée", className: "bg-slate-100 text-slate-700" },
};

export default function TableauActualites({ actualites, occupe, formulaireOuvert, onModifier, onChangerStatut, onSupprimer }) {
    return (
        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                    <tr>
                        <th className="px-4 py-3">Titre</th>
                        <th className="px-4 py-3">Publication</th>
                        <th className="px-4 py-3">Statut</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                    {actualites.map((actu) => {
                        const statut = STATUTS[actu.statutActualite];
                        const publiee = actu.statutActualite === "PUBLIE";

                        return (
                            <tr key={actu.idActualite} className="text-slate-700">
                                <td className="min-w-52 px-4 py-3 font-semibold text-slate-900">
                                    {publiee
                                        ? <Link to={`/MMI/actus/${actu.idActualite}`} className="text-mmi-bleu hover:underline">{actu.titre}</Link>
                                        : actu.titre}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3">
                                    {actu.datePublication ? new Date(actu.datePublication).toLocaleDateString("fr-FR") : "—"}
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statut.className}`}>{statut.libelle}</span>
                                </td>
                                <td className="space-x-2 whitespace-nowrap px-4 py-3 text-right">
                                    <Bouton
                                        Icone={FaEdit} 
                                        disabled={occupe || formulaireOuvert} 
                                        onClick={() => onModifier(actu)}
                                    >
                                        Modifier
                                    </Bouton>
                                    <Bouton
                                        variante={publiee ? "neutre" : "succes"}
                                        Icone={publiee ? FaArchive : FaCheck}
                                        disabled={occupe}
                                        onClick={() => onChangerStatut(actu)}
                                    >
                                        {publiee ? "Archiver" : "Publier"}
                                    </Bouton>
                                    <Bouton
                                        variante="danger"
                                        Icone={FaTrash}
                                        disabled={occupe || formulaireOuvert}
                                        onClick={() => onSupprimer(actu)}
                                    >
                                        Supprimer
                                    </Bouton>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}