import { useState } from "react";

// Ouverture / fermeture d'une carte, et message de succès
// (le focus rendu à « Modifier » est géré dans Carte.jsx)
export function useEdition(surOuverture) {
    const [enEdition, setEnEdition] = useState(false);
    const [retour, setRetour] = useState("");

    return {
        enEdition,
        retour,
        ouvrir: () => {
            surOuverture?.();
            setRetour("");
            setEnEdition(true);
        },
        annuler: () => setEnEdition(false),
        terminer: (texte) => {
            setRetour(texte);
            setEnEdition(false);
        },
    };
}

// Envoi d'un formulaire : état d'envoi et message d'erreur
export function useEnvoi() {
    const [envoi, setEnvoi] = useState(false);
    const [message, setMessage] = useState("");

    async function lancer(action) {
        setMessage("");
        setEnvoi(true);
        try {
            await action();
        } catch (erreur) {
            setMessage(erreur.message);
        } finally {
            setEnvoi(false);
        }
    }

    return { envoi, message, lancer, effacer: () => setMessage("") };
}
