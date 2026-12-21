import { createContext, useContext } from "react";

// Contexte partagé dans tout le site : la JPO en cours et l'état de ses inscriptions
export const JpoContext = createContext(null);

// const { jpo, chargement, inscriptionsOuvertes } = useJpo();
// Inscription de l'utilisateur à la JPO : const { inscriptionJpo, inscrireJpo, trouverInscription } = useJpo();
export function useJpo() {
    return useContext(JpoContext);
}
