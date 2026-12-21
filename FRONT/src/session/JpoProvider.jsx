// JPO en cours et inscriptions JPO de l'utilisateur connecté

import { useCallback, useEffect, useState } from "react";
import { inscriptionsJpoApi, jposApi } from "../services/api";
import { useAuth } from "./useAuth";
import { JpoContext } from "./useJpo";

// "2027-02-14" -> Date locale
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
    const [inscriptionsChargees, setInscriptionsChargees] = useState(false); // vrai une fois la 1re lecture finie

    // Relit la JPO en cours (au démarrage, et quand l'admin ouvre / ferme les inscriptions)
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

    // Relit les inscriptions JPO (à la connexion, et après une (dés)inscription)
    const rechargerInscriptions = useCallback(() =>
        inscriptionsJpoApi.mesInscriptions()
            .then((liste) => setInscriptions(liste.filter((item) => item.statutInscription !== "ANNULEE")))
            .catch(() => setInscriptions([]))
            .finally(() => setInscriptionsChargees(true)),
    []);

    useEffect(() => {
        rechargerJpo();
    }, [rechargerJpo]);

    useEffect(() => {
        if (estConnecte) rechargerInscriptions();
    }, [estConnecte, rechargerInscriptions]);

    // Rafraîchit après une validation admin, même si l'utilisateur garde la page ouverte.
    useEffect(() => {
        if (!estConnecte) return;

        const intervalle = window.setInterval(rechargerInscriptions, 10000);
        const actualiserAuRetour = () => {
            if (document.visibilityState === "visible") {
                rechargerInscriptions();
            }
        };

        window.addEventListener("focus", actualiserAuRetour);
        document.addEventListener("visibilitychange", actualiserAuRetour);

        return () => {
            window.clearInterval(intervalle);
            window.removeEventListener("focus", actualiserAuRetour);
            document.removeEventListener("visibilitychange", actualiserAuRetour);
        };
    }, [estConnecte, rechargerInscriptions]);

    // Déconnecté : aucune inscription (on ne garde pas celles du compte précédent)
    const mesInscriptions = estConnecte ? inscriptions : [];

    // Inscrit l'utilisateur à une JPO ; une erreur (inscriptions fermées...) remonte à l'appelant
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
        erreur, // true si le back n'a pas répondu (différent de "aucune JPO")
        inscriptionsOuvertes: jpo?.inscriptionPossible === true,
        inscriptionJpo: jpo ? trouverInscription(jpo.idJpo) : null, // inscription à la JPO en cours, ou null
        chargementInscriptions: estConnecte && !inscriptionsChargees, // inscriptions de l'utilisateur pas encore lues
        trouverInscription,
        inscrireJpo,
        rechargerJpo,
        rechargerInscriptions,
    };

    return <JpoContext value={valeur}>{children}</JpoContext>;
}
