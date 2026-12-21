import { useState } from "react";
import { Link } from "react-router-dom";
import { FaLock } from "react-icons/fa";
import { useAuth } from "../../../session/useAuth";

// Même taille pour tous les boutons du bandeau
const BOUTON =
  "inline-flex min-h-11 items-center justify-center rounded-md px-5 font-semibold transition-colors " +
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

// Boutons du bandeau bleu, côte à côte, après le choix de la JPO :
// « S'inscrire à la JPO » (si besoin) puis « Voir mes inscriptions » (ou « Se connecter »).
// S'inscrire à la JPO est obligatoire avant de pouvoir s'inscrire à ses activités.
export default function ActionsInscription({ jpo, inscriptionJpo, onInscrireJpo }) {
  const { chargement, estConnecte } = useAuth();
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");

  if (chargement) return null;

  async function inscrire() {
    setEnvoi(true);
    setErreur("");
    try {
      await onInscrireJpo();
    } catch (e) {
      setErreur(e.message);
    } finally {
      setEnvoi(false);
    }
  }

  // Bouton d'inscription à la JPO : seulement pour un utilisateur connecté et pas encore inscrit
  const afficherInscription = jpo && estConnecte && !inscriptionJpo;

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex flex-wrap gap-3">
        {afficherInscription &&
          (jpo.inscriptionPossible ? (
            <button
              type="button"
              onClick={inscrire}
              disabled={envoi}
              className={`${BOUTON} cursor-pointer bg-[#00936e] text-white hover:bg-[#92c56e] disabled:cursor-not-allowed disabled:opacity-60`}
            >
              {envoi ? "Inscription…" : "S’inscrire à la JPO"}
            </button>
          ) : (
            // Inscriptions fermées : on l'indique pour expliquer « Inscription JPO requise » sur les activités
            <span className={`${BOUTON} gap-2 bg-white/15 text-white`}>
              <FaLock aria-hidden="true" />
              Inscriptions fermées
            </span>
          ))}

        <Link
          to={estConnecte ? "/mon-espace?onglet=jpo" : "/auth"}
          className={`${BOUTON} bg-white text-[#212684] hover:bg-blue-50`}
        >
          {estConnecte ? "Voir mes inscriptions" : "Se connecter"}
        </Link>
      </div>

      {erreur && (
        <p className="text-sm font-medium text-red-200" role="alert">
          {erreur}
        </p>
      )}
    </div>
  );
}
