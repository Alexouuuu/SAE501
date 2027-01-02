import Carrousel from "../../../composants/listes/carrousel";
import placeholder from "../../../images/placeholder.webp";

// Photos de l'activité dans un carrousel
export default function ActiviteGalerie({ images, titre }) {
    return (
        <div className="mb-8 rounded-lg bg-mmi-bleu-fonce p-2">
            <Carrousel images={images} alt={titre} imageDeSecours={placeholder} className="rounded-md" />
        </div>
    );
}
