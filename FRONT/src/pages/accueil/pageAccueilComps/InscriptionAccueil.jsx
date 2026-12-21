import { useState } from "react";
import { Link } from "react-router-dom";
import { FaCheckCircle, FaLocationArrow, FaLock } from "react-icons/fa";

import { useAuth } from "../../../session/useAuth";
import { useJpo } from "../../../session/useJpo";

// Grand bouton vert de l'accueil (lien ou bouton)
const BOUTON_PRINCIPAL =
    "group inline-flex min-h-13 cursor-pointer items-center justify-center gap-3 rounded-md bg-[#00936e] px-7 text-xl font-bold transition-colors hover:bg-[#92c56e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60";

// Flèche qui tourne au survol (même animation qu'avant)
const Fleche = () => (
    <FaLocationArrow aria-hidden="true" className="mt-1 transform transition-transform duration-300 group-hover:rotate-45" />
);

// Boutons de l'accueil : le bouton principal et le message changent selon la situation
// - pas connecté : « Créer un compte pour la JPO »
// - connecté, pas inscrit, inscriptions ouvertes : message + « S'inscrire à la JPO » (inscription directe)
// - connecté, pas inscrit, inscriptions fermées : message + « Voir le programme »
// - connecté et inscrit : message + « Choisir mes activités »
// children = les autres boutons (Infos sur la JPO, Nous contacter), affichés à la suite
export default function InscriptionAccueil({ children }) {
    const { chargement: chargementAuth, estConnecte, utilisateur } = useAuth();
    const { jpo, chargement: chargementJpo, chargementInscriptions, inscriptionsOuvertes, inscriptionJpo, inscrireJpo } = useJpo();
    const [envoi, setEnvoi] = useState(false);
    const [erreur, setErreur] = useState("");

    async function inscrire() {
        setEnvoi(true);
        setErreur("");
        try {
            await inscrireJpo(jpo.idJpo); // l'inscription met à jour le contexte : on passe au cas « inscrit »
        } catch (e) {
            setErreur(e.message);
        } finally {
            setEnvoi(false);
        }
    }

    const prenom = utilisateur?.prenom ? ` ${utilisateur.prenom}` : "";
    let message = null; // { Icone, texte }
    let bouton = null;

    if (chargementAuth || chargementJpo || chargementInscriptions) {
        // On attend de savoir qui est connecté avant d'afficher le bouton (évite un mauvais bouton pendant un instant)
    } else if (!estConnecte) {
        bouton = (
            <Link to="/auth?mode=inscription" className={BOUTON_PRINCIPAL}>
                Créer un compte pour la JPO
                <Fleche />
            </Link>
        );
    } else if (!jpo) {
        // Aucune JPO prévue pour l'instant
        message = { Icone: FaLock, texte: `Bonjour${prenom}, aucune JPO n’est encore programmée.` };
        bouton = (
            <Link to="/mon-espace" className={BOUTON_PRINCIPAL}>
                Accéder à mon espace
                <Fleche />
            </Link>
        );
    } else if (inscriptionJpo) {
        message = { Icone: FaCheckCircle, texte: `Vous êtes inscrit à la JPO` };
        bouton = (
            <Link to="/JPO/planning-jpo" className={BOUTON_PRINCIPAL}>
                Choisir mes activités
                <Fleche />
            </Link>
        );
    } else if (inscriptionsOuvertes) {
        message = { Icone: null, texte: `Bonjour${prenom}, vous n’êtes pas encore inscrit à la JPO.` };
        bouton = (
            <button type="button" onClick={inscrire} disabled={envoi} className={BOUTON_PRINCIPAL}>
                {envoi ? "Inscription…" : "S’inscrire à la JPO"}
                <Fleche />
            </button>
        );
    } else {
        message = { Icone: FaLock, texte: "Les inscriptions à la JPO ne sont pas encore ouvertes." };
        bouton = (
            <Link to="/JPO/planning-jpo" className={BOUTON_PRINCIPAL}>
                Voir le programme
                <Fleche />
            </Link>
        );
    }

    return (
        <div className="mt-8">
            {/* Message selon la situation, dans une pastille au-dessus des boutons */}
            {message && (
                <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 font-semibold backdrop-blur-sm">
                    {message.Icone && <message.Icone aria-hidden="true" className="shrink-0" />}
                    {message.texte}
                </p>
            )}

            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                {bouton}
                {children}
            </div>

            {erreur && (
                <p className="mt-4 font-medium text-red-200" role="alert">
                    {erreur}
                </p>
            )}
        </div>
    );
}
