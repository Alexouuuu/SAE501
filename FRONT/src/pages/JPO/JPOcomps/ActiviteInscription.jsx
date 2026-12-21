import { useEffect, useState } from "react";
import { useConfirmation } from "../../../composants/modal/useConfirmation";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../../session/useAuth";
import { inscriptionsEvenementApi } from "../../../services/api";

// Forme commune des boutons (la couleur est ajoutée par chaque variante)
const boutonClassName =
    "flex min-h-11 w-full cursor-pointer items-center justify-center rounded-md border px-5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-60";
const boutonPleinClassName = `${boutonClassName} border-[#212684] bg-[#212684] text-white hover:bg-[#3c3792] focus-visible:outline-[#3c3792]`;
// Annuler son inscription : même rouge que les autres « Se désinscrire »
const boutonRougeClassName = `${boutonClassName} border-red-200 bg-red-50 text-red-700 enabled:hover:border-red-700 enabled:hover:bg-red-700 enabled:hover:text-white focus-visible:outline-red-700`;

// Inscription à l'activité.
// onChange : appelé après une (dés)inscription, pour recompter les places.
export default function ActiviteInscription({ activite, onChange }) {
    const confirmer = useConfirmation(); // modal de confirmation du site (au lieu du confirm() du navigateur)
    const { chargement, estConnecte } = useAuth();
    const { pathname } = useLocation();
    const [inscription, setInscription] = useState(undefined);
    const [envoi, setEnvoi] = useState(false);
    const [erreur, setErreur] = useState("");

    const { idEvenement, commencee, capaciteMax, nbrInscripts } = activite;
    const complet = capaciteMax > 0 && nbrInscripts >= capaciteMax;

    // Inscription de l'utilisateur à cette activité (null si aucune)
    useEffect(() => {
        if (!estConnecte) return;
        let ignore = false;
        inscriptionsEvenementApi.mesInscriptions()
            .then((liste) => liste.find((element) =>
                element.idEvenement === idEvenement && element.statutInscription !== "ANNULEE"
            ) ?? null)
            .catch(() => null) // au pire, le back refusera une double inscription
            .then((trouvee) => {
                if (!ignore) setInscription(trouvee);
            });
        return () => {
            ignore = true;
        };
    }, [estConnecte, idEvenement]);

    async function lancer(action) {
        setEnvoi(true);
        setErreur("");
        try {
            setInscription(await action());
        } catch (e) {
            setErreur(e.message);
        } finally {
            setEnvoi(false);
            onChange();
        }
    }

    const inscrire = () => lancer(() => inscriptionsEvenementApi.inscrire(idEvenement));

    async function annuler() {
        const ok = await confirmer({
            titre: "Annuler l’inscription",
            message: "Annuler votre inscription à cette activité ?",
            libelleConfirmer: "Me désinscrire",
            libelleAnnuler: "Garder mon inscription",
        });
        if (!ok) return;
        lancer(async () => {
            await inscriptionsEvenementApi.annuler(inscription.idInscriptionEvenement);
            return null;
        });
    }

    // Message et bouton selon l'état de l'inscription
    let message = "";
    let bouton = null;
    if (chargement || (estConnecte && inscription === undefined)) {
        message = "Vérification de votre inscription…";
    } else if (estConnecte && inscription) {
        message = inscription.statutInscription === "CONFIRMEE"
            ? "Votre inscription est confirmée."
            : "Vous êtes inscrit. Votre inscription est en attente de confirmation.";
        if (!commencee) {
            bouton = (
                <button type="button" onClick={annuler} disabled={envoi} className={boutonRougeClassName}>
                    {envoi ? "Annulation…" : "Annuler mon inscription"}
                </button>
            );
        }
    } else if (commencee) {
        message = "Les inscriptions sont terminées.";
    } else if (complet) {
        message = "Une place se libère si quelqu’un annule son inscription.";
    } else if (!estConnecte) {
        bouton = <Link to="/auth" state={{ depuis: pathname }} className={boutonPleinClassName}>Se connecter pour s’inscrire</Link>;
    } else {
        bouton = (
            <button type="button" onClick={inscrire} disabled={envoi} className={boutonPleinClassName}>
                {envoi ? "Inscription…" : "S’inscrire"}
            </button>
        );
    }

    return (
        <div className="mt-6 space-y-4">
            {message && <p className="leading-6 text-gray-700" role="status">{message}</p>}
            {bouton}
            {erreur && <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{erreur}</p>}
        </div>
    );
}
