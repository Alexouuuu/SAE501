// Modal de confirmation unique du site (placé dans main.jsx), appelé via useConfirmation().

import { useCallback, useState } from "react";
import ModalConfirmation from "./ModalConfirmation";
import { ConfirmationContext } from "../logique/useConfirmation";

export default function ConfirmationProvider({ children }) {
    // Demande en cours, ou null si le modal est fermé
    const [demande, setDemande] = useState(null);

    const confirmer = useCallback(
        (options) =>
            new Promise((resolve) => {
                setDemande((precedente) => {
                    precedente?.repondre(false); // annule une demande déjà ouverte
                    return { ...options, repondre: resolve };
                });
            }),
        []
    );

    function repondre(reponse) {
        demande?.repondre(reponse);
        setDemande(null);
    }

    return (
        <ConfirmationContext value={confirmer}>
            {children}
            <ModalConfirmation
                ouvert={demande !== null}
                titre={demande?.titre}
                message={demande?.message}
                libelleConfirmer={demande?.libelleConfirmer}
                libelleAnnuler={demande?.libelleAnnuler}
                danger={demande?.danger}
                onConfirmer={() => repondre(true)}
                onAnnuler={() => repondre(false)}
            />
        </ConfirmationContext>
    );
}
