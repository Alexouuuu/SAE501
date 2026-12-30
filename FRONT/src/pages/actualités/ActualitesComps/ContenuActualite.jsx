// témi kergastel
import { imagesApi } from "../../../services/api";
import Carrousel from "../../../composants/listes/carrousel";
import TexteMarkdown from "../../../composants/miseEnPage/texteMarkdown";
import placeholder from "../../../images/placeholder.webp";

// Titre, date, images (la couverture en premier) et texte d'une actualité
export default function ContenuActualite({ actualite }) {
    const date = new Date(actualite.datePublication).toLocaleDateString("fr-FR", { dateStyle: "long" });

    return (
        <article>
            <h1 className="text-balance text-3xl font-extrabold tracking-tight wrap-break-word text-mmi-bleu sm:text-4xl">
                {actualite.titre}
            </h1>
            <p className="mt-3 text-gray-600">
                Publié le <time dateTime={actualite.datePublication}>{date}</time>
                {actualite.auteur && ` par ${actualite.auteur}`}
            </p>
            <Carrousel
                images={actualite.idsIMG.map(imagesApi.fichier)}
                alt={actualite.titre}
                imageDeSecours={placeholder}
                className="mt-8 rounded-lg"
            />
            <div className="mt-8">
                <TexteMarkdown>{actualite.contenu}</TexteMarkdown>
            </div>
        </article>
    );
}