// Témi
// Suppression du compte : mot de passe puis confirmation
import { utilisateursApi } from "../../../../services/api";
import Bouton from "../../../../composants/boutons/Bouton";
import { useConfirmation } from "../../../../composants/modal/useConfirmation";
import Champ from "../../../auth/AuthComp/Champ";
import useValidation from "../../../auth/AuthComp/useValidation";
import Carte, { Alerte } from "./Carte";
import { useEdition, useEnvoi } from "./useEdition";

export default function SupprimerCompte() {
    const confirmer = useConfirmation();
    const { erreurs, surSortie, surSaisie, validerTout, reinitialiser } = useValidation();
    const { envoi, message, lancer, effacer } = useEnvoi();
    const edition = useEdition(() => {
        reinitialiser();
        effacer();
    });

    async function handleSubmit(event) {
        event.preventDefault();
        const formulaire = event.currentTarget;
        if (!validerTout(formulaire)) return;
        const password = formulaire.elements.password.value;

        const ok = await confirmer({
            titre: "Supprimer mon compte",
            message: "Votre compte, vos inscriptions et vos commentaires seront définitivement supprimés. Cette action est irréversible.",
            libelleConfirmer: "Supprimer définitivement",
        });
        if (!ok) return;

        lancer(async () => {
            await utilisateursApi.supprimerMonCompte(password);
            // Rechargement complet : vide les données du compte et évite la redirection vers /auth
            window.location.replace("/");
        });
    }

    return (
        <Carte
            titre="Suppression du compte"
            edition={edition}
            libelleBouton="Supprimer mon compte"
            varianteBouton="danger"
        >
            {edition.enEdition ? (
                <form className="space-y-5" noValidate onSubmit={handleSubmit} onBlur={surSortie} onChange={surSaisie}>
                    <Champ
                        label="Mot de passe actuel"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        aide="Saisissez votre mot de passe pour confirmer votre identité."
                        erreur={erreurs.password}
                        autoFocus
                    />
                    <div className="flex flex-wrap justify-end gap-3">
                        <Bouton variante="neutre" onClick={edition.annuler} disabled={envoi}>
                            Annuler
                        </Bouton>
                        <Bouton variante="danger" type="submit" disabled={envoi}>
                            {envoi ? "Suppression…" : "Supprimer mon compte"}
                        </Bouton>
                    </div>
                    {message && <Alerte type="erreur">{message}</Alerte>}
                </form>
            ) : (
                <p className="text-gray-600">
                    La suppression efface définitivement votre compte, vos inscriptions et vos commentaires.
                </p>
            )}
        </Carte>
    );
}