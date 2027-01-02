import { FaRegCalendarCheck } from "react-icons/fa";
import { useAuth } from "../../../session/logique/useAuth";

// Pastille : nombre d'activités où l'on est inscrit, ou invitation à se connecter
// activites et inscriptions valent null pendant le chargement
export default function EtatInscription({ activites, inscriptions }) {
  const { chargement, estConnecte } = useAuth();

  if (chargement) return null;

  let message = "Connectez-vous pour vous inscrire aux activités.";
  if (estConnecte && (!inscriptions || !activites)) {
    return null;
  } else if (estConnecte) {
    const nbrInscrits = inscriptions.filter(({ idEvenement }) =>
      activites.some((activite) => activite.idEvenement === idEvenement),
    ).length;
    message =
      nbrInscrits === 0
        ? "Vous n’êtes inscrit à aucune activité."
        : `Vous êtes inscrit à ${nbrInscrits} ${nbrInscrits === 1 ? "activité" : "activités"}.`;
  }

  return (
    <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm text-blue-50">
      <FaRegCalendarCheck aria-hidden="true" />
      {message}
    </p>
  );
}
