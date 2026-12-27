import { utilisateursApi } from "../../../../services/api";
import Champ from "../../../auth/AuthComp/Champ";
import useValidation from "../../../auth/AuthComp/useValidation";
import Carte, { Actions, Alerte } from "./Carte";
import { useEdition, useEnvoi } from "./useEdition";

// La confirmation doit être identique au nouveau mot de passe
function reglePassword(nom, formulaire) {
    if (nom === "confirmation" && formulaire.elements.confirmation.value !== formulaire.elements.nouveau.value) {
        return "Les mots de passe ne correspondent pas.";
    }
    return "";
}

// Carte « Mot de passe »
export default function MotDePasse() {
    const { erreurs, surSortie, surSaisie, validerTout, reinitialiser } = useValidation(reglePassword);
    const { envoi, message, lancer, effacer } = useEnvoi();
    const edition = useEdition(() => {
        reinitialiser();
        effacer();
    });

    function handleSubmit(event) {
        event.preventDefault();
        const formulaire = event.currentTarget;
        if (!validerTout(formulaire)) return;
        const champs = Object.fromEntries(new FormData(formulaire));

        lancer(async () => {
            await utilisateursApi.modifierPassword(champs.ancien, champs.nouveau);
            edition.terminer("Votre mot de passe a été modifié.");
        });
    }

    return (
        <Carte titre="Mot de passe" edition={edition}>
            {edition.enEdition ? (
                <form className="space-y-5" noValidate onSubmit={handleSubmit} onBlur={surSortie} onChange={surSaisie}>
                    <Champ
                        label="Mot de passe actuel"
                        name="ancien"
                        type="password"
                        autoComplete="current-password"
                        erreur={erreurs.ancien}
                        autoFocus
                    />
                    <Champ
                        label="Nouveau mot de passe"
                        name="nouveau"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                        maxLength={72}
                        aide="Entre 8 et 72 caractères."
                        erreur={erreurs.nouveau}
                    />
                    <Champ
                        label="Confirmer le nouveau mot de passe"
                        name="confirmation"
                        type="password"
                        autoComplete="new-password"
                        erreur={erreurs.confirmation}
                    />

                    <Actions envoi={envoi} onAnnuler={edition.annuler} />
                    {message && <Alerte type="erreur">{message}</Alerte>}
                </form>
            ) : (
                <p>
                    <span aria-hidden="true" className="text-xl font-bold tracking-widest text-gray-900">••••••••</span>
                    <span className="sr-only">Mot de passe masqué</span>
                </p>
            )}
        </Carte>
    );
}