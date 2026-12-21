import { useState } from "react";

// ouverture/fermeture d'une carte + message de succes
// (le focus rendu au bouton « Modifier » à la fermeture est géré dans Carte.jsx)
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

// envoi d'un formulaire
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
