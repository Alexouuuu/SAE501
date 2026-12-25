import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../../session/useAuth";
import { commentairesApi } from "../../../services/api";

import Bouton from "../../../composants/boutons/Bouton";

const LONGUEUR_MAX = 200; // caractères par commentaire (même limite dans CommentaireService, côté back)

// Formulaire d'envoi d'un commentaire, réservé aux inscrits confirmés (sinon, un message explique pourquoi)
// suiviInscription : voir useInscriptionActivite
export default function FormulaireCommentaire({
    idEvenement,
    suiviInscription,
    onCommentaireAjoute,
}) {
    const { pathname } = useLocation();
    const { chargement, estConnecte } = useAuth();
    const { inscription, verification, erreur: erreurInscription } = suiviInscription;
    const [contenu, setContenu] = useState("");
    const [envoi, setEnvoi] = useState(false);
    const [retour, setRetour] = useState({ erreur: "", message: "" });

    async function envoyer(event) {
        event.preventDefault();
        setEnvoi(true);
        setRetour({ erreur: "", message: "" });
        try {
            const cree = await commentairesApi.creer(
                contenu.trim(),
                idEvenement
            );
            setContenu("");
            setRetour({
                erreur: "",
                message: "Votre commentaire est en attente de validation.",
            });
            onCommentaireAjoute?.(cree);
        } catch (e) {
            setRetour({ erreur: e.message, message: "" });
        } finally {
            setEnvoi(false);
        }
    }

    if (chargement || verification) {
        return <p className="mb-8 leading-7 text-gray-600" role="status">Vérification de votre inscription…</p>;
    }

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

    if (erreurInscription) {
        return (
            <p className="mb-8 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
                Impossible de vérifier votre inscription. Rechargez la page pour réessayer.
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
            <p className="mb-8 leading-7 text-red-700">
                Votre inscription est en attente de validation. Vous pourrez
                laisser un commentaire <br></br> une fois l'inscription acceptée.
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
                <p id="commentaire-aide" className="text-sm text-gray-600">{contenu.length} / {LONGUEUR_MAX} caractères, publié après validation.</p>
                <Bouton
                    variante="principal"
                    type="submit"
                    disabled={envoi || !contenu.trim()}
                    className="min-h-11 px-5"
                >
                    {envoi ? "Envoi…" : "Envoyer"}
                </Bouton>
            </div>

            {retour.message && <p className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800" role="status">{retour.message}</p>}
            {retour.erreur && <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{retour.erreur}</p>}
        </form>
    );
}
