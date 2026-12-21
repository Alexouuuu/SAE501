import Carrousel from "../../../composants/listes/carrousel";
import placeholder from "../../../images/placeholder.webp";

// Photos de l'activité dans un carrousel (boutons précédent / suivant et points de navigation)
// images : liste d'adresses
export default function ActiviteGalerie({ images, titre }) {
    return (
        // Cadre bleu MMI foncé autour du carrousel : la marge intérieure est remplie de bleu
        <div className="mb-8 rounded-lg bg-mmi-bleu-fonce p-2">
            <Carrousel images={images} alt={titre} imageDeSecours={placeholder} className="rounded-md" />
        </div>
    );
}
