// gestion etat jpo : la JPO en cours + les inscriptions JPO de l'utilisateur connecté

import { useCallback, useEffect, useState } from "react";
import { inscriptionsJpoApi, jposApi } from "../services/api";
import { useAuth } from "./useAuth";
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
    const { estConnecte } = useAuth();
    const [jpo, setJpo] = useState(null);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState(false);
    const [inscriptions, setInscriptions] = useState([]); // inscriptions JPO (non annulées) de l'utilisateur

    // Relit la JPO en cours (appelé au démarrage, et par l'admin quand il ouvre/ferme les inscriptions)
    const rechargerJpo = useCallback(() =>
        jposApi.lister()
            .then((jpos) => {
                setJpo(choisirJpo(jpos));
                setErreur(false);
            })
            .catch((e) => {
                console.error("La JPO n’a pas pu être chargée :", e);
                setErreur(true);
            })
            .finally(() => setChargement(false)),
    []);

    // Relit les inscriptions JPO de l'utilisateur (appelé à la connexion, et après une (dés)inscription dans Mon espace)
    const rechargerInscriptions = useCallback(() =>
        inscriptionsJpoApi.mesInscriptions()
            .then((liste) => setInscriptions(liste.filter((item) => item.statutInscription !== "ANNULEE")))
            .catch(() => setInscriptions([])),
    []);

    useEffect(() => {
        rechargerJpo();
    }, [rechargerJpo]);

    useEffect(() => {
        if (estConnecte) rechargerInscriptions();
    }, [estConnecte, rechargerInscriptions]);

    // Déconnecté : aucune inscription (on ne garde pas celles du compte précédent)
    const mesInscriptions = estConnecte ? inscriptions : [];

    // Inscription de l'utilisateur connecté à une JPO. En cas d'erreur (inscriptions fermées...), l'exception remonte.
    async function inscrireJpo(idJpo) {
        const nouvelle = await inscriptionsJpoApi.inscrire(idJpo);
        setInscriptions((liste) => [...liste, nouvelle]);
    }

    // Son inscription à une JPO donnée, ou null
    function trouverInscription(idJpo) {
        return mesInscriptions.find((item) => item.idJpo === idJpo) ?? null;
    }

    const valeur = {
        jpo, // { idJpo, titre, date, dateJpo, inscriptionPossible } ou null s'il n'y a aucune JPO
        chargement,
        erreur, // true si le back n'a pas répondu (à ne pas confondre avec "aucune JPO")
        inscriptionsOuvertes: jpo?.inscriptionPossible === true,
        inscriptionJpo: jpo ? trouverInscription(jpo.idJpo) : null, // inscription à la JPO en cours, ou null
        trouverInscription,
        inscrireJpo,
        rechargerJpo,
        rechargerInscriptions,
    };

    return <JpoContext value={valeur}>{children}</JpoContext>;
}
