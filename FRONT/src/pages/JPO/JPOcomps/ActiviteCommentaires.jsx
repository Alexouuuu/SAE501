import { useEffect, useState } from "react";
import { useConfirmation } from "../../../composants/modal/useConfirmation";
import { Link, useLocation } from "react-router-dom";
import { FaTrash } from "react-icons/fa";
import { useAuth } from "../../../session/useAuth";
import {
    commentairesApi,
    inscriptionsEvenementApi,
} from "../../../services/api";
import Pagination from "../../../composants/listes/pagination";

const LONGUEUR_MAX = 200; // caractères par commentaire
const COMMENTAIRES_PAR_PAGE = 5;

const formaterDate = (date) =>
    new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

// Formulaire d'envoi (lien de connexion si déconnecté)
function FormulaireCommentaire({ idEvenement, inscription }) {
    const { pathname } = useLocation();
    const { chargement, estConnecte } = useAuth();
    const [contenu, setContenu] = useState("");
    const [envoi, setEnvoi] = useState(false);
    const [retour, setRetour] = useState({ erreur: "", message: "" });

    async function envoyer(event) {
        event.preventDefault();
        setEnvoi(true);
        setRetour({ erreur: "", message: "" });
        try {
            await commentairesApi.creer(contenu.trim(), idEvenement);
            setContenu("");
            setRetour({ erreur: "", message: "Merci ! Votre commentaire sera publié après validation par l’équipe." });
        } catch (e) {
            setRetour({ erreur: e.message, message: "" });
        } finally {
            setEnvoi(false);
        }
    }

    if (chargement) return null;

    if (!estConnecte) {
        return (
            <p className="mb-8 leading-7 text-gray-700">
                <Link
                    to="/auth"
                    state={{ depuis: pathname }}
                    className="font-semibold text-[#212684] underline underline-offset-4 hover:decoration-2"
                >
                    Connectez-vous
                </Link>{" "}
                pour laisser un commentaire.
            </p>
        );
    }

    if (!inscription) {
        return (
            <p className="mb-8 leading-7 text-gray-700">
                Inscrivez-vous à cette activité pour laisser un commentaire.
            </p>
        );
    }

    if (inscription.statutInscription !== "CONFIRMEE") {
        return (
            <p className="mb-8 leading-7 text-amber-800">
                Votre inscription est en attente de validation. Vous pourrez
                commenter une fois l’inscription acceptée.
            </p>
        );
    }

    return (
        <form onSubmit={envoyer} className="mb-8">
            <label htmlFor="commentaire" className="font-semibold text-gray-900">Votre commentaire</label>
            <textarea
                id="commentaire"
                value={contenu}
                onChange={(event) => setContenu(event.target.value)}
                maxLength={LONGUEUR_MAX}
                rows={3}
                required
                aria-describedby="commentaire-aide"
                className="mt-2 block w-full rounded-md border border-gray-300 bg-white px-4 py-3 leading-7 text-gray-900 outline-none transition-colors hover:border-mmi-bleu focus:border-mmi-bleu focus:ring-1 focus:ring-mmi-bleu"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p id="commentaire-aide" className="text-sm text-gray-600">{LONGUEUR_MAX} caractères maximum, publié après validation.</p>
                <button
                    type="submit"
                    disabled={envoi}
                    className="inline-flex min-h-11 cursor-pointer items-center rounded-md bg-[#212684] px-5 font-semibold text-white transition-colors enabled:hover:bg-[#3c3792] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3c3792] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {envoi ? "Envoi…" : "Envoyer"}
                </button>
            </div>

            {retour.message && <p className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800" role="status">{retour.message}</p>}
            {retour.erreur && <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{retour.erreur}</p>}
        </form>
    );
}

// Commentaires publiés d'une activité, paginés
export default function ActiviteCommentaires({ idEvenement }) {
    const confirmer = useConfirmation(); // modal de confirmation du site (au lieu du confirm() du navigateur)
    const { utilisateur, estAdmin } = useAuth();
    const [commentaires, setCommentaires] = useState(null); // null : chargement
    const [erreur, setErreur] = useState("");
    const [page, setPage] = useState(1); // page affichée (commence à 1)
    const [inscription, setInscription] = useState(null);
    const [inscriptionChargee, setInscriptionChargee] = useState(false);

    useEffect(() => {
        let ignore = false;
        if (!utilisateur) {
            return () => {
                ignore = true;
            };
        }

        inscriptionsEvenementApi.mesInscriptions()
            .then((liste) => {
                if (!ignore) {
                    const trouvee = liste.find((element) =>
                        element.idEvenement === idEvenement &&
                        element.statutInscription !== "ANNULEE"
                    ) ?? null;
                    setInscription(trouvee);
                    setInscriptionChargee(true);
                }
            })
            .catch(() => {
                if (!ignore) setInscriptionChargee(true);
            });
        return () => {
            ignore = true;
        };
    }, [idEvenement, utilisateur]);

    useEffect(() => {
        let ignore = false;
        commentairesApi.listerParEvenement(idEvenement)
            .then((liste) => {
                if (!ignore) setCommentaires(liste);
            })
            .catch(() => {
                if (!ignore) setErreur("Les commentaires n’ont pas pu être chargés.");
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
            {(!utilisateur || inscriptionChargee) && (
                <FormulaireCommentaire
                    idEvenement={idEvenement}
                    inscription={inscription}
                />
            )}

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
                                    className="shrink-0 cursor-pointer rounded-md border border-red-200 bg-red-50 p-2 text-red-700 transition-colors hover:border-red-700 hover:bg-red-700 hover:text-white focus-visible:outline-2 focus-visible:outline-red-700"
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
