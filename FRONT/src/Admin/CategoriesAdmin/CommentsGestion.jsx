import { useEffect, useMemo, useState } from "react";
import { FaTrash } from "react-icons/fa";

import {
    commentairesApi,
    evenementsApi,
    jposApi,
    utilisateursApi,
} from "../../services/api";

import { useConfirmation } from "../../composants/logique/useConfirmation";
import BarreRecherche from "../../composants/listes/BarreRecherche";
import Pagination from "../../composants/listes/pagination";
import SelectFiltre from "../../composants/listes/SelectFiltre";
import Spinner from "../../composants/animations/Spinner";
import Bouton from "../../composants/boutons/Bouton";
import MenuActions from "../../composants/navigation/MenuActions";

const COMMENTAIRES_PAR_PAGE = 5;

const normaliser = (texte) =>
    texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const LIBELLES_STATUT = {
    EN_ATTENTE: "En attente",
    PUBLIE: "Publié",
    MASQUE: "Masqué",
    SUPPRIME: "Supprimé",
};

const STYLES_STATUT = {
    EN_ATTENTE: "bg-yellow-100 text-yellow-800",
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
    const [rechercheUtilisateur, setRechercheUtilisateur] = useState("");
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

    // Rafraîchit la liste sans obligation de recharger toute la page.
    useEffect(() => {
        let ignore = false;
        const intervalle = window.setInterval(() => {
            commentairesApi.listerTous()
                .then((liste) => {
                    if (!ignore) setCommentaires(liste);
                })
                .catch(() => {});
        }, 10000);

        return () => {
            ignore = true;
            window.clearInterval(intervalle);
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
            .filter((commentaire) => {
                const mots = normaliser(rechercheUtilisateur).split(/\s+/).filter(Boolean);
                if (mots.length === 0) return true;

                const auteur = utilisateurs.find(
                    (utilisateur) => utilisateur.idUtilisateur === commentaire.idAuteur
                );
                const texteAuteur = normaliser(
                    [auteur?.prenom, auteur?.nom, auteur?.email].filter(Boolean).join(" ")
                );
                return mots.every((mot) => texteAuteur.includes(mot));
            })
            .sort(
                (a, b) =>
                    new Date(b.dateCreation).getTime()
                    - new Date(a.dateCreation).getTime()
            );
    }, [commentaires, filtreStatut, filtreActivite, rechercheUtilisateur, utilisateurs]);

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
        const ok = await confirmer({
            titre: "Afficher le commentaire",
            message: "Ce commentaire sera visible sur la page de l'activité.",
            libelleConfirmer: "Afficher",
            libelleAnnuler: "Annuler",
            danger: false,
        });
        if (!ok) return;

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
        const ok = await confirmer({
            titre: "Masquer le commentaire",
            message: "Ce commentaire ne sera plus visible sur la page de l'activité.",
            libelleConfirmer: "Masquer",
            libelleAnnuler: "Annuler",
        });
        if (!ok) return;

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
            message: "Ce commentaire ne sera plus visible sur le site. Il restera dans les commentaires supprimés, où vous pourrez l'effacer définitivement.",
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

    async function supprimerDefinitivement(commentaire) {
        const ok = await confirmer({
            titre: "Supprimer définitivement",
            message: "Cette action est irréversible.",
            libelleConfirmer: "Supprimer définitivement",
            libelleAnnuler: "Annuler",
        });
        if (!ok) return;

        setEnvoi(true);
        setErreur("");
        setMessage("");
        try {
            await commentairesApi.supprimerDefinitivement(
                commentaire.idCommentaire
            );
            setCommentaires((liste) =>
                liste.filter(
                    (element) =>
                        element.idCommentaire !== commentaire.idCommentaire
                )
            );
            setMessage("Le commentaire a été supprimé définitivement.");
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

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <SelectFiltre
                    label="Statut"
                    value={filtreStatut}
                    onChange={(valeur) => {
                        setFiltreStatut(valeur);
                        setPage(1);
                    }}
                >
                    <option value="TOUS">Tous les statuts</option>
                    <option value="EN_ATTENTE">En attente</option>
                    <option value="PUBLIE">Publiés</option>
                    <option value="MASQUE">Masqués</option>
                    <option value="SUPPRIME">Supprimés</option>
                </SelectFiltre>

                <SelectFiltre
                    label="Activité"
                    value={filtreActivite}
                    onChange={(valeur) => {
                        setFiltreActivite(valeur);
                        setPage(1);
                    }}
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
                </SelectFiltre>

                <BarreRecherche
                    label="Utilisateur"
                    placeholder="Nom, prénom ou mail"
                    largeur="sm:w-full"
                    value={rechercheUtilisateur}
                    onChange={(texte) => {
                        setRechercheUtilisateur(texte);
                        setPage(1);
                    }}
                />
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

                                    {commentaire.statutCommentaire === "SUPPRIME" ? (
                                        <Bouton
                                            variante="danger"
                                            Icone={FaTrash}
                                            disabled={envoi}
                                            onClick={() => supprimerDefinitivement(commentaire)}
                                        >
                                            Supprimer définitivement
                                        </Bouton>
                                    ) : (
                                        <MenuActions
                                            label="Actions sur le commentaire"
                                            actions={
                                                commentaire.statutCommentaire === "PUBLIE"
                                                    ? [
                                                        {
                                                            label: "Masquer",
                                                            onClick: () => masquer(commentaire),
                                                        },
                                                        {
                                                            label: "Supprimer",
                                                            danger: true,
                                                            onClick: () => supprimer(commentaire),
                                                        },
                                                    ]
                                                    : [
                                                        {
                                                            label: "Afficher",
                                                            onClick: () => publier(commentaire),
                                                        },
                                                        {
                                                            label: "Supprimer",
                                                            danger: true,
                                                            onClick: () => supprimer(commentaire),
                                                        },
                                                    ]
                                            }
                                        />
                                    )}
                                </div>

                                <p className="mt-4 whitespace-pre-line wrap-break-word leading-7 text-slate-700">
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
