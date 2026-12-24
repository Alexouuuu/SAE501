import { useEffect, useState } from "react";
import { useConfirmation } from "../../../composants/modal/useConfirmation";
import { FaTrash } from "react-icons/fa";
import { useAuth } from "../../../session/useAuth";
import { commentairesApi } from "../../../services/api";
import { BOUTON_ICONE, COULEURS_BOUTON } from "../../../composants/boutons/boutonsTableau";
import Pagination from "../../../composants/listes/pagination";
import FormulaireCommentaire from "./FormulaireCommentaire";

const COMMENTAIRES_PAR_PAGE = 5;

const formaterDate = (date) =>
    new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

// Commentaires publiés d'une activité, paginés
// suiviInscription : voir useInscriptionActivite
export default function ActiviteCommentaires({ idEvenement, suiviInscription }) {
    const confirmer = useConfirmation(); // modal de confirmation du site (au lieu du confirm() du navigateur)
    const { utilisateur, estAdmin } = useAuth();
    const [commentaires, setCommentaires] = useState(null); // null : chargement
    const [erreur, setErreur] = useState("");
    const [page, setPage] = useState(1); // page affichée (commence à 1)

    useEffect(() => {
        let ignore = false;
        commentairesApi.listerParEvenement(idEvenement)
            .then((liste) => {
                if (!ignore) setCommentaires(liste);
            })
            .catch(() => {
                if (!ignore) setErreur("Les commentaires n'ont pas pu être chargés.");
            });
        return () => {
            ignore = true;
        };
    }, [idEvenement]);

    async function supprimer(idCommentaire) {
        const ok = await confirmer({
            titre: "Supprimer le commentaire",
            message: "Supprimer ce commentaire ?",
            libelleConfirmer: "Supprimer",
        });
        if (!ok) return;
        setErreur("");
        try {
            await commentairesApi.supprimer(idCommentaire);
            setCommentaires((liste) => liste.filter((element) => element.idCommentaire !== idCommentaire));
        } catch (e) {
            setErreur(e.message);
        }
    }

    // Pagination par paquets de 5
    const totalPages = Math.ceil((commentaires?.length ?? 0) / COMMENTAIRES_PAR_PAGE);
    // Jamais au-delà de la dernière page (ex. après une suppression)
    const pageCourante = Math.min(page, Math.max(totalPages, 1));
    // Exemple : page 2 -> commentaires 6 à 10 (index 5 à 9)
    const commentairesPage = (commentaires ?? []).slice(
        (pageCourante - 1) * COMMENTAIRES_PAR_PAGE,
        pageCourante * COMMENTAIRES_PAR_PAGE
    );

    return (
        <div className="mt-4">
            {/* Champ pour écrire son commentaire, au-dessus de la liste */}
            <FormulaireCommentaire idEvenement={idEvenement} suiviInscription={suiviInscription} />

            {erreur && <p className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{erreur}</p>}
            {commentaires === null && !erreur && <p className="text-gray-600" role="status">Chargement des commentaires…</p>}
            {commentaires?.length === 0 && <p className="leading-7 text-gray-600">Aucun commentaire pour le moment.</p>}
            {commentaires?.length > 0 && (
                <ul className="divide-y divide-gray-200">
                    {commentairesPage.map(({ idCommentaire, idAuteur, auteur, dateCreation, contenu }) => (
                        <li key={idCommentaire} className="flex items-start justify-between gap-4 py-4">
                            <div className="min-w-0">
                                <p className="flex flex-wrap items-baseline gap-x-3">
                                    <span className="font-semibold text-gray-900">{auteur}</span>
                                    <time dateTime={dateCreation} className="text-sm text-gray-600">{formaterDate(dateCreation)}</time>
                                </p>
                                <p className="mt-1 max-w-prose whitespace-pre-line wrap-anywhere leading-7 text-gray-700">{contenu}</p>
                            </div>
                            {(estAdmin || idAuteur === utilisateur?.idUtilisateur) && (
                                <button
                                    type="button"
                                    onClick={() => supprimer(idCommentaire)}
                                    aria-label={`Supprimer le commentaire de ${auteur}`}
                                    title="Supprimer"
                                    className={`${BOUTON_ICONE} ${COULEURS_BOUTON.rouge}`}
                                >
                                    <FaTrash aria-hidden="true" className="h-4 w-4" />
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {/* Pagination (cachée s'il n'y a qu'une page) */}
            <Pagination page={pageCourante} totalPages={totalPages} onChange={setPage} className="mt-6" />
        </div>
    );
}
