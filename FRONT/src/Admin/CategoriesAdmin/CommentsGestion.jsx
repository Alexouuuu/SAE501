import { useEffect, useMemo, useState } from "react";
import {
    commentairesApi,
    evenementsApi,
    jposApi,
    utilisateursApi,
} from "../../services/api";
import { useConfirmation } from "../../composants/modal/useConfirmation";
import Pagination from "../../composants/listes/pagination";
import Spinner from "../../composants/animations/Spinner";

const COMMENTAIRES_PAR_PAGE = 10;

const LIBELLES_STATUT = {
    EN_ATTENTE: "En attente",
    PUBLIE: "Publié",
    MASQUE: "Masqué",
    SUPPRIME: "Supprimé",
};

const STYLES_STATUT = {
    EN_ATTENTE: "bg-amber-100 text-amber-800",
    PUBLIE: "bg-green-100 text-green-800",
    MASQUE: "bg-slate-200 text-slate-700",
    SUPPRIME: "bg-red-100 text-red-700",
};

export default function CommentsGestion() {
    const confirmer = useConfirmation();
    const [commentaires, setCommentaires] = useState([]);
    const [jpos, setJpos] = useState([]);
    const [activites, setActivites] = useState([]);
    const [utilisateurs, setUtilisateurs] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [envoi, setEnvoi] = useState(false);
    const [erreur, setErreur] = useState("");
    const [message, setMessage] = useState("");
    const [filtreStatut, setFiltreStatut] = useState("TOUS");
    const [filtreActivite, setFiltreActivite] = useState("TOUTES");
    const [page, setPage] = useState(1);

    useEffect(() => {
        let ignore = false;

        Promise.all([
            commentairesApi.listerTous(),
            jposApi.lister(),
            evenementsApi.lister(),
            utilisateursApi.listerTousAdmin(),
        ])
            .then(([listeCommentaires, listeJpos, listeActivites, listeUtilisateurs]) => {
                if (!ignore) {
                    setCommentaires(listeCommentaires);
                    setJpos(listeJpos);
                    setActivites(listeActivites);
                    setUtilisateurs(listeUtilisateurs);
                }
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

    const commentaireFiltres = useMemo(() => {
        return [...commentaires]
            .filter((commentaire) =>
                filtreStatut === "TOUS"
                    ? true
                    : commentaire.statutCommentaire === filtreStatut
            )
            .filter((commentaire) =>
                filtreActivite === "TOUTES"
                    ? true
                    : commentaire.idEvenement === Number(filtreActivite)
            )
            .sort(
                (a, b) =>
                    new Date(b.dateCreation).getTime()
                    - new Date(a.dateCreation).getTime()
            );
    }, [commentaires, filtreStatut, filtreActivite]);

    const totalPages = Math.ceil(
        commentaireFiltres.length / COMMENTAIRES_PAR_PAGE
    );
    const pageCourante = Math.min(page, Math.max(totalPages, 1));
    const commentairesPage = commentaireFiltres.slice(
        (pageCourante - 1) * COMMENTAIRES_PAR_PAGE,
        pageCourante * COMMENTAIRES_PAR_PAGE
    );

    function trouverUtilisateur(idUtilisateur) {
        return utilisateurs.find(
            (utilisateur) => utilisateur.idUtilisateur === idUtilisateur
        );
    }

    function trouverActivite(idEvenement) {
        return activites.find(
            (activite) => activite.idEvenement === idEvenement
        );
    }

    function trouverJpo(idJpo) {
        return jpos.find((jpo) => jpo.idJpo === idJpo);
    }

    async function publier(commentaire) {
        setEnvoi(true);
        setErreur("");
        setMessage("");
        try {
            const miseAJour = await commentairesApi.publier(
                commentaire.idCommentaire
            );
            setCommentaires((liste) =>
                liste.map((element) =>
                    element.idCommentaire === miseAJour.idCommentaire
                        ? miseAJour
                        : element
                )
            );
            setMessage("Le commentaire est maintenant publié.");
        } catch (e) {
            setErreur(e.message);
        } finally {
            setEnvoi(false);
        }
    }

    async function masquer(commentaire) {
        setEnvoi(true);
        setErreur("");
        setMessage("");
        try {
            const miseAJour = await commentairesApi.masquer(
                commentaire.idCommentaire
            );
            setCommentaires((liste) =>
                liste.map((element) =>
                    element.idCommentaire === miseAJour.idCommentaire
                        ? miseAJour
                        : element
                )
            );
            setMessage("Le commentaire est maintenant masqué.");
        } catch (e) {
            setErreur(e.message);
        } finally {
            setEnvoi(false);
        }
    }

    async function supprimer(commentaire) {
        const ok = await confirmer({
            titre: "Supprimer le commentaire",
            message: "Ce commentaire sera supprimé définitivement de la modération.",
            libelleConfirmer: "Supprimer",
            libelleAnnuler: "Annuler",
        });
        if (!ok) return;

        setEnvoi(true);
        setErreur("");
        setMessage("");
        try {
            const miseAJour = await commentairesApi.supprimer(
                commentaire.idCommentaire
            );
            setCommentaires((liste) =>
                liste.map((element) =>
                    element.idCommentaire === miseAJour.idCommentaire
                        ? miseAJour
                        : element
                )
            );
            setMessage("Le commentaire a été supprimé.");
        } catch (e) {
            setErreur(e.message);
        } finally {
            setEnvoi(false);
        }
    }

    if (chargement) {
        return <Spinner label="Chargement des commentaires…" />;
    }

    return (
        <section>
            <div>
                <h2 className="text-2xl font-bold text-gray-900">
                    Gestion des commentaires
                </h2>
                <p className="mt-1 text-gray-600">
                    Modérez les commentaires envoyés sur les activités.
                </p>
            </div>

            {erreur && (
                <p className="mt-4 rounded-lg bg-red-50 p-3 text-red-700" role="alert">
                    {erreur}
                </p>
            )}
            {message && (
                <p className="mt-4 rounded-lg bg-green-50 p-3 text-green-800" role="status">
                    {message}
                </p>
            )}

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <label className="text-sm font-semibold text-slate-700">
                    Statut
                    <select
                        value={filtreStatut}
                        onChange={(e) => {
                            setFiltreStatut(e.target.value);
                            setPage(1);
                        }}
                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2"
                    >
                        <option value="TOUS">Tous les statuts</option>
                        <option value="EN_ATTENTE">En attente</option>
                        <option value="PUBLIE">Publiés</option>
                        <option value="MASQUE">Masqués</option>
                        <option value="SUPPRIME">Supprimés</option>
                    </select>
                </label>

                <label className="text-sm font-semibold text-slate-700">
                    Activité
                    <select
                        value={filtreActivite}
                        onChange={(e) => {
                            setFiltreActivite(e.target.value);
                            setPage(1);
                        }}
                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2"
                    >
                        <option value="TOUTES">Toutes les activités</option>
                        {activites.map((activite) => (
                            <option
                                key={activite.idEvenement}
                                value={activite.idEvenement}
                            >
                                {activite.titre}
                            </option>
                        ))}
                    </select>
                </label>
            </div>

            {commentaireFiltres.length === 0 ? (
                <p className="mt-6 text-slate-600">
                    Aucun commentaire ne correspond à ces filtres.
                </p>
            ) : (
                <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">
                    {commentairesPage.map((commentaire) => {
                        const auteur = trouverUtilisateur(commentaire.idAuteur);
                        const activite = trouverActivite(commentaire.idEvenement);
                        const jpo = activite
                            ? trouverJpo(activite.idJpo)
                            : null;

                        return (
                            <article
                                key={commentaire.idCommentaire}
                                className="border-b border-slate-100 p-5 last:border-b-0"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="font-bold text-slate-900">
                                                {auteur
                                                    ? `${auteur.prenom} ${auteur.nom}`
                                                    : `Utilisateur #${commentaire.idAuteur}`}
                                            </p>
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-bold ${STYLES_STATUT[commentaire.statutCommentaire]}`}
                                            >
                                                {LIBELLES_STATUT[commentaire.statutCommentaire]}
                                            </span>
                                        </div>

                                        <p className="mt-1 text-sm text-slate-600">
                                            {jpo?.titre ?? "JPO inconnue"}
                                            {" - "}
                                            {activite?.titre ?? `Activité #${commentaire.idEvenement}`}
                                        </p>
                                        <time
                                            dateTime={commentaire.dateCreation}
                                            className="mt-1 block text-xs text-slate-500"
                                        >
                                            {new Date(
                                                commentaire.dateCreation
                                            ).toLocaleString("fr-FR")}
                                        </time>
                                    </div>

                                    {commentaire.statutCommentaire !== "SUPPRIME" && (
                                        <div className="flex flex-wrap gap-2">
                                            {commentaire.statutCommentaire !== "PUBLIE" && (
                                                <button
                                                    type="button"
                                                    disabled={envoi}
                                                    onClick={() => publier(commentaire)}
                                                    className="rounded-lg border border-green-300 px-3 py-2 text-sm font-semibold text-green-700 hover:bg-green-50 disabled:opacity-50"
                                                >
                                                    Afficher
                                                </button>
                                            )}
                                            {commentaire.statutCommentaire !== "MASQUE" && (
                                                <button
                                                    type="button"
                                                    disabled={envoi}
                                                    onClick={() => masquer(commentaire)}
                                                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                                                >
                                                    Désafficher
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                disabled={envoi}
                                                onClick={() => supprimer(commentaire)}
                                                className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                                            >
                                                Supprimer
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <p className="mt-4 whitespace-pre-line break-words leading-7 text-slate-700">
                                    {commentaire.contenu}
                                </p>
                            </article>
                        );
                    })}
                </div>
            )}

            <Pagination
                page={pageCourante}
                totalPages={totalPages}
                onChange={setPage}
                className="mt-6"
            />
        </section>
    );
}
