import { useEffect, useState } from "react";
import { useJpo } from "../../session/useJpo";
import { chargerActivites } from "../../services/activites";

// Les activités de la JPO en cours (liste vide s'il n'y a pas encore de JPO)
// const { activites, chargement, erreur } = useActivites();
export default function useActivites() {
    const { jpo, chargement: chargementJpo, erreur: erreurJpo } = useJpo();
    const idJpo = jpo?.idJpo;
    const [resultat, setResultat] = useState(null); // { activites, erreur }

    useEffect(() => {
        if (idJpo === undefined) return;
        let ignore = false;
        chargerActivites(idJpo)
            .then((activites) => ({ activites, erreur: false }))
            .catch((e) => {
                console.error("Le programme de la JPO n’a pas pu être chargé :", e);
                return { activites: [], erreur: true };
            })
            .then((nouveau) => {
                if (!ignore) setResultat(nouveau);
            });
        return () => {
            ignore = true;
        };
    }, [idJpo]);

    return {
        activites: resultat?.activites ?? [],
        chargement: chargementJpo || (idJpo !== undefined && resultat === null),
        erreur: erreurJpo || resultat?.erreur === true,
    };
}
