import { createContext, useContext } from "react";

// Contexte partagé dans tout le site : la JPO en cours et l'état de ses inscriptions
export const JpoContext = createContext(null);

// const { jpo, inscriptionsOuvertes, inscriptionJpo, inscrireJpo } = useJpo();
export function useJpo() {
    return useContext(JpoContext);
}
