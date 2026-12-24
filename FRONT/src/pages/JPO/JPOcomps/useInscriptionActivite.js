import { useEffect, useState } from "react";
import { useAuth } from "../../../session/useAuth";
import { inscriptionsEvenementApi } from "../../../services/api";

// Inscription de l'utilisateur connecté à une activité.
// Chargée une seule fois par la page, puis partagée entre le bouton d'inscription et les commentaires.
export default function useInscriptionActivite(idEvenement) {
    const { utilisateur } = useAuth();
    const idUtilisateur = utilisateur?.idUtilisateur ?? null;
    const cle = idUtilisateur === null ? null : `${idUtilisateur}-${idEvenement}`;
    const [resultat, setResultat] = useState(null); // { cle, inscription, erreur }

    useEffect(() => {
        if (cle === null) return;
        let ignore = false;
        inscriptionsEvenementApi.mesInscriptions()
            .then((liste) => {
                const inscription = liste.find((element) =>
                    element.idEvenement === idEvenement && element.statutInscription !== "ANNULEE"
                ) ?? null;
                return { cle, inscription, erreur: false };
            })
            .catch(() => ({ cle, inscription: null, erreur: true }))
            .then((nouveau) => {
                if (!ignore) setResultat(nouveau);
            });
        return () => {
            ignore = true;
        };
    }, [cle, idEvenement]);

    // Un résultat d'un autre utilisateur ou d'une autre activité est ignoré
    const aJour = cle !== null && resultat?.cle === cle;

    return {
        inscription: aJour ? resultat.inscription : null, // null : pas inscrit
        verification: cle !== null && !aJour,             // true : réponse du back attendue
        erreur: aJour && resultat.erreur,                 // true : inscription impossible à vérifier
        // Après une (dés)inscription
        setInscription: (inscription) =>
            setResultat((actuel) => (actuel?.cle === cle ? { cle, inscription, erreur: false } : actuel)),
    };
}
