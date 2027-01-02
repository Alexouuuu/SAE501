import { createContext, useContext } from "react";

// La JPO en cours et l'état de ses inscriptions
export const JpoContext = createContext(null);

// const { jpo, inscriptionsOuvertes, inscriptionJpo, inscrireJpo } = useJpo();
export function useJpo() {
    return useContext(JpoContext);
}
