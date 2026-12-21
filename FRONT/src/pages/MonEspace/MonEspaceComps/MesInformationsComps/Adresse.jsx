import { useEffect, useState } from "react";
import { utilisateursApi } from "../../../../services/api";
import Spinner from "../../../../composants/animations/Spinner";
import Champ from "../../../auth/AuthComp/Champ";
import useValidation from "../../../auth/AuthComp/useValidation";
import Carte, { Actions, Alerte, Info } from "./Carte";
import { useEdition, useEnvoi } from "./useEdition";

// Carte « Adresse » : lecture ou formulaire
export default function Adresse() {
    const { erreurs, surSortie, surSaisie, validerTout, reinitialiser } = useValidation();
    const { envoi, message, lancer, effacer } = useEnvoi();
    const edition = useEdition(() => {
        reinitialiser();
        effacer();
    });

    const [adresse, setAdresse] = useState(null);
    const [etat, setEtat] = useState("chargement"); // "chargement", "ok" ou "erreur"

    useEffect(() => {
        utilisateursApi.monAdresse()
            .then((a) => {
                setAdresse(a); // null si l'utilisateur n'a pas encore d'adresse (204)
                setEtat("ok");
            })
            .catch(() => setEtat("erreur"));
    }, []);

    function handleSubmit(event) {
        event.preventDefault();
        const formulaire = event.currentTarget;
        if (!validerTout(formulaire)) return;
        const champs = Object.fromEntries(new FormData(formulaire));

        lancer(async () => {
            const misAJour = await utilisateursApi.modifierAdresse({
                adresse: champs.adresse.trim(),
                complementAdresse: champs.complementAdresse.trim() || null,
                codePostal: champs.codePostal.trim(),
                ville: champs.ville.trim(),
            });
            setAdresse(misAJour);
            edition.terminer("Votre adresse a été mise à jour.");
        });
    }

    // Contenu de la carte selon l'état
    let contenu;
    if (etat === "chargement") {
        contenu = <Spinner label="Chargement de votre adresse…" className="py-4" />;
    } else if (etat === "erreur") {
        contenu = <Alerte type="erreur">Votre adresse n'est pas disponible pour le moment.</Alerte>;
    } else if (edition.enEdition) {
        contenu = (
            <form className="space-y-5" noValidate onSubmit={handleSubmit} onBlur={surSortie} onChange={surSaisie}>
                <Champ
                    label="Adresse (numéro et voie)"
                    name="adresse"
                    autoComplete="address-line1"
                    defaultValue={adresse?.adresse ?? ""}
                    erreur={erreurs.adresse}
                    autoFocus
                />
                <Champ
                    label="Complément d'adresse"
                    name="complementAdresse"
                    autoComplete="address-line2"
                    required={false}
                    defaultValue={adresse?.complementAdresse ?? ""}
                />

                <div className="grid gap-5 sm:grid-cols-2">
                    <Champ
                        label="Code postal"
                        name="codePostal"
                        autoComplete="postal-code"
                        inputMode="numeric"
                        pattern="[0-9]{5}"
                        data-message-format="Saisissez un code postal à 5 chiffres."
                        defaultValue={adresse?.codePostal ?? ""}
                        erreur={erreurs.codePostal}
                    />
                    <Champ
                        label="Ville"
                        name="ville"
                        autoComplete="address-level2"
                        defaultValue={adresse?.ville ?? ""}
                        erreur={erreurs.ville}
                    />
                </div>

                <Actions envoi={envoi} onAnnuler={edition.annuler} />
                {message && <Alerte type="erreur">{message}</Alerte>}
            </form>
        );
    } else if (!adresse) {
        contenu = <p className="text-gray-600">Aucune adresse renseignée.</p>;
    } else {
        contenu = (
            <dl className="grid gap-5 sm:grid-cols-2">
                <Info label="Adresse" valeur={adresse.adresse} />
                <Info label="Complément d'adresse" valeur={adresse.complementAdresse} />
                <Info label="Code postal" valeur={adresse.codePostal} />
                <Info label="Ville" valeur={adresse.ville} />
            </dl>
        );
    }

    return (
        <Carte
            titre="Adresse"
            edition={edition}
            libelleBouton={adresse ? "Modifier" : "Ajouter"}
            desactive={etat !== "ok"}
        >
            {contenu}
        </Carte>
    );
}
