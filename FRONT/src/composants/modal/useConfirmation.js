// Remplace window.confirm : renvoie une promesse, true si confirmé, false sinon.
// const confirmer = useConfirmation();
// if (!(await confirmer({ titre, message, libelleConfirmer: "Supprimer" }))) return;
// Options : titre, message, libelleConfirmer, libelleAnnuler, danger (true par défaut)

import { createContext, useContext } from "react";

export const ConfirmationContext = createContext(null);

export function useConfirmation() {
    const confirmer = useContext(ConfirmationContext);
    if (!confirmer) throw new Error("useConfirmation doit être utilisé dans <ConfirmationProvider>.");
    return confirmer;
}
