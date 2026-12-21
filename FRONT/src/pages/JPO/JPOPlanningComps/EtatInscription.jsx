import { Link } from "react-router-dom";
import { useAuth } from "../../../session/useAuth";

export default function EtatInscription({ activites, inscriptions }) {
  const { chargement, estConnecte } = useAuth();

  if (chargement) return null;

  let message = "Connectez-vous pour vous inscrire aux activités.";
  if (estConnecte && (!inscriptions || !activites)) {
    message = ""; // encore en chargement
  } else if (estConnecte) {
    // Seulement les inscriptions aux activités de cette JPO
    const nbrInscrits = inscriptions.filter(({ idEvenement }) =>
      activites.some((activite) => activite.idEvenement === idEvenement),
    ).length;
    message =
      nbrInscrits === 0
        ? "Vous n’êtes inscrit à aucune activité."
        : `Vous êtes inscrit à ${nbrInscrits} ${nbrInscrits === 1 ? "activité" : "activités"}.`;
  }

  return (
    <div className="border-t border-white/25 pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0">
      {message && <p className="max-w-xs leading-7">{message}</p>}
      <Link
        to={estConnecte ? "/mon-espace?onglet=jpo" : "/auth"}
        className="mt-4 inline-flex min-h-11 items-center rounded-md bg-white px-5 font-semibold text-[#212684] transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        {estConnecte ? "Voir mes inscriptions" : "Se connecter"}
      </Link>
    </div>
  );
}
