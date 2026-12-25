import { useEffect, useState } from "react";
import { useConfirmation } from "../../../composants/modal/useConfirmation";
import { useAuth } from "../../../session/useAuth";
import { commentairesApi } from "../../../services/api";

import Pagination from "../../../composants/listes/pagination";
import Spinner from "../../../composants/animations/Spinner";
import FormulaireCommentaire from "./FormulaireCommentaire";
import CommentaireActivite from "./CommentaireActivite";

const COMMENTAIRES_PAR_PAGE = 5;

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

    // Rafraîchit les statuts après une action de l'administrateur dans une autre vue.
    useEffect(() => {
        let ignore = false;
        const intervalle = window.setInterval(() => {
            commentairesApi.listerParEvenement(idEvenement)
                .then((liste) => {
                    if (!ignore) setCommentaires(liste);
                })
                .catch(() => {});
        }, 10000);

        return () => {
            ignore = true;
            window.clearInterval(intervalle);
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

    async function modifier(idCommentaire, contenu) {
        setErreur("");
        try {
            const miseAJour = await commentairesApi.modifier(idCommentaire, contenu);
            setCommentaires((liste) =>
                liste.map((commentaire) =>
                    commentaire.idCommentaire === miseAJour.idCommentaire
                        ? {
                            ...commentaire,
                            contenu: miseAJour.contenu,
                            statutCommentaire: miseAJour.statutCommentaire,
                            dateCreation: miseAJour.dateCreation,
                        }
                        : commentaire
                )
            );
        } catch (e) {
            setErreur(e.message);
        }
    }

    async function publier(idCommentaire) {
        const ok = await confirmer({
            titre: "Afficher le commentaire",
            message: "Ce commentaire sera visible par tous les visiteurs.",
            libelleConfirmer: "Afficher",
            libelleAnnuler: "Annuler",
            danger: false,
        });
        if (!ok) return;

        setErreur("");
        try {
            const miseAJour = await commentairesApi.publier(idCommentaire);
            setCommentaires((liste) =>
                liste.map((commentaire) =>
                    commentaire.idCommentaire === miseAJour.idCommentaire
                        ? { ...commentaire, statutCommentaire: miseAJour.statutCommentaire }
                        : commentaire
                )
            );
            // L'administrateur doit voir tout de suite le nouveau statut.
            const rechargement = await commentairesApi.listerParEvenement(idEvenement);
            setCommentaires(rechargement);
        } catch (e) {
            setErreur(e.message);
        }
    }

    async function masquer(idCommentaire) {
        const ok = await confirmer({
            titre: "Masquer le commentaire",
            message: "Ce commentaire ne sera plus visible sur la page de l'activité.",
            libelleConfirmer: "Masquer",
            libelleAnnuler: "Annuler",
        });
        if (!ok) return;

        setErreur("");
        try {
            const miseAJour = await commentairesApi.masquer(idCommentaire);
            setCommentaires((liste) =>
                liste.map((commentaire) =>
                    commentaire.idCommentaire === miseAJour.idCommentaire
                        ? { ...commentaire, statutCommentaire: miseAJour.statutCommentaire }
                        : commentaire
                )
            );
            // Masqué = retrait de la vue publique, mais reste disponible dans l'admin.
            const rechargement = await commentairesApi.listerParEvenement(idEvenement);
            setCommentaires(rechargement);
        } catch (e) {
            setErreur(e.message);
        }
    }

    function ajouterCommentaire(commentaire) {
        const nouveau = {
            idCommentaire: commentaire.idCommentaire,
            idAuteur: commentaire.idAuteur,
            auteur: utilisateur
                ? `${utilisateur.prenom} ${utilisateur.nom}`.trim()
                : "Utilisateur",
            dateCreation: commentaire.dateCreation,
            contenu: commentaire.contenu,
            statutCommentaire: commentaire.statutCommentaire,
        };
        setCommentaires((liste) => {
            const existants = liste ?? [];
            const premierEnAttente = existants.findIndex(
                (element) => element.statutCommentaire !== "PUBLIE"
            );
            const position = premierEnAttente === -1
                ? existants.length
                : premierEnAttente;
            return [
                ...existants.slice(0, position),
                nouveau,
                ...existants.slice(position),
            ];
        });
        setPage(1);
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
            <FormulaireCommentaire
                idEvenement={idEvenement}
                suiviInscription={suiviInscription}
                onCommentaireAjoute={ajouterCommentaire}
            />

            {erreur && <p className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{erreur}</p>}
            {commentaires === null && !erreur && <Spinner label="Chargement des commentaires…" className="py-4" />}
            {commentaires?.length === 0 && <p className="leading-7 text-gray-600">Aucun commentaire pour le moment.</p>}
            {commentaires?.length > 0 && (
                <ul className="space-y-4">
                    {commentairesPage.map((commentaire) => (
                        <CommentaireActivite
                            key={commentaire.idCommentaire}
                            commentaire={commentaire}
                            utilisateur={utilisateur}
                            estAdmin={estAdmin}
                            onModifier={modifier}
                            onSupprimer={supprimer}
                            onPublier={publier}
                            onMasquer={masquer}
                        />
                    ))}
                </ul>
            )}

            {/* Pagination (cachée s'il n'y a qu'une page) */}
            <Pagination page={pageCourante} totalPages={totalPages} onChange={setPage} className="mt-6" />
        </div>
    );
}
