import { useEffect, useRef, useState } from "react";

// ouverture/fermeture d'une carte + message de succes
export function useEdition(surOuverture) {
    const [enEdition, setEnEdition] = useState(false);
    const [retour, setRetour] = useState("");
    const boutonRef = useRef(null);
    const rendreFocus = useRef(false);

    useEffect(() => {
        if (!enEdition && rendreFocus.current) {
            rendreFocus.current = false;
            boutonRef.current?.focus();
        }
    }, [enEdition]);

    return {
        enEdition,
        retour,
        boutonRef,
        ouvrir: () => {
            surOuverture?.();
            setRetour("");
            setEnEdition(true);
        },
        annuler: () => {
            rendreFocus.current = true;
            setEnEdition(false);
        },
        terminer: (texte) => {
            rendreFocus.current = true;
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
