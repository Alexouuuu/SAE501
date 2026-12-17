// gestion etat jpo

import { useEffect, useState } from "react";
import { jposApi } from "../services/api";
import { JpoContext } from "./useJpo";


function lireDate(texte) {
    const [annee, mois, jour] = texte.split("-").map(Number);
    return new Date(annee, mois - 1, jour);
}

// JPO en cours = la prochaine à venir (aujourd'hui compris), sinon la plus récente
function choisirJpo(jpos) {
    if (jpos.length === 0) return null;
    const aujourdHui = new Date();
    aujourdHui.setHours(0, 0, 0, 0);

    const triees = jpos
        .map((jpo) => ({ ...jpo, dateJpo: lireDate(jpo.date) }))
        .sort((a, b) => a.dateJpo - b.dateJpo);

    return triees.find((jpo) => jpo.dateJpo >= aujourdHui) ?? triees[triees.length - 1];
}

export default function JpoProvider({ children }) {
    const [jpo, setJpo] = useState(null);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState(false);

    useEffect(() => {
        jposApi.lister()
            .then((jpos) => setJpo(choisirJpo(jpos)))
            .catch((e) => {
                console.error("La JPO n’a pas pu être chargée :", e);
                setErreur(true);
            })
            .finally(() => setChargement(false));
    }, []);

    const valeur = {
        jpo, // { idJpo, titre, date, dateJpo, inscriptionPossible } ou null s'il n'y a aucune JPO
        chargement,
        erreur, // true si le back n'a pas répondu (à ne pas confondre avec "aucune JPO")
        inscriptionsOuvertes: jpo?.inscriptionPossible === true,
    };

    return <JpoContext value={valeur}>{children}</JpoContext>;
}
