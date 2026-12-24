import { useState } from "react";
import Bouton from "../../../composants/boutons/Bouton";
import MenuActionsCommentaire from "./MenuActionsCommentaire";

const LONGUEUR_MAX = 200;

const formaterDate = (date) =>
    new Date(date).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });

// Affiche un commentaire avec son statut et les actions disponibles.
export default function CommentaireActivite({
    commentaire,
    utilisateur,
    estAdmin,
    onModifier,
    onSupprimer,
    onPublier,
    onMasquer,
}) {
    const [edition, setEdition] = useState(false);
    const [contenu, setContenu] = useState(commentaire.contenu);
    const [envoi, setEnvoi] = useState(false);

    const estAuteur =
        commentaire.idAuteur === utilisateur?.idUtilisateur;
    const enAttente = commentaire.statutCommentaire === "EN_ATTENTE";

    async function enregistrer() {
        if (!contenu.trim()) return;
        setEnvoi(true);
        await onModifier(commentaire.idCommentaire, contenu.trim());
        setEnvoi(false);
        setEdition(false);
    }

    let actions = [];
    if (estAdmin) {
        if (commentaire.statutCommentaire === "PUBLIE") {
            actions = [
                {
                    label: "Masquer",
                    onClick: () => onMasquer(commentaire.idCommentaire),
                },
                {
                    label: "Supprimer",
                    danger: true,
                    onClick: () => onSupprimer(commentaire.idCommentaire),
                },
            ];
        } else if (
            commentaire.statutCommentaire === "EN_ATTENTE"
            || commentaire.statutCommentaire === "MASQUE"
        ) {
            actions = [
                {
                    label: "Afficher",
                    onClick: () => onPublier(commentaire.idCommentaire),
                },
                {
                    label: "Supprimer",
                    danger: true,
                    onClick: () => onSupprimer(commentaire.idCommentaire),
                },
            ];
        }
    } else if (estAuteur) {
        actions = [
            {
                label: "Modifier",
                onClick: () => setEdition(true),
            },
            {
                label: "Supprimer",
                danger: true,
                onClick: () => onSupprimer(commentaire.idCommentaire),
            },
        ];
    }

    return (
        <li
            className={
                "flex items-start justify-between gap-4 py-4 " +
                (enAttente
                    ? "rounded-lg border-l-4 border-amber-400 bg-slate-100 px-4"
                    : "")
            }
        >
            <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline gap-x-3">
                    <span className="font-semibold text-gray-900">
                        {commentaire.auteur}
                    </span>
                    <time
                        dateTime={commentaire.dateCreation}
                        className="text-sm text-gray-600"
                    >
                        {formaterDate(commentaire.dateCreation)}
                    </time>
                </p>

                {enAttente && (
                    <p className="mt-2 text-sm font-semibold text-amber-800">
                        En attente de validation
                    </p>
                )}

                {edition ? (
                    <div className="mt-3">
                        <textarea
                            value={contenu}
                            maxLength={LONGUEUR_MAX}
                            rows={3}
                            onChange={(event) => setContenu(event.target.value)}
                            className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 leading-7 text-slate-900 outline-none focus:border-mmi-bleu focus:ring-1 focus:ring-mmi-bleu"
                        />
                        <p className="mt-1 text-xs text-slate-500">
                            {contenu.length} / {LONGUEUR_MAX} caractères
                        </p>
                        <div className="mt-3 flex gap-2">
                            <Bouton
                                variante="principal"
                                type="button"
                                disabled={envoi || !contenu.trim()}
                                onClick={enregistrer}
                            >
                                {envoi ? "Modification…" : "Mettre à jour"}
                            </Bouton>
                            <Bouton
                                variante="neutre"
                                type="button"
                                disabled={envoi}
                                onClick={() => {
                                    setContenu(commentaire.contenu);
                                    setEdition(false);
                                }}
                            >
                                Annuler
                            </Bouton>
                        </div>
                    </div>
                ) : (
                    <p className="mt-1 max-w-prose whitespace-pre-line wrap-anywhere leading-7 text-gray-700">
                        {commentaire.contenu}
                    </p>
                )}
            </div>

            {actions.length > 0 && !edition && (
                <MenuActionsCommentaire
                    actions={actions}
                    label="Actions sur le commentaire"
                />
            )}
        </li>
    );
}
