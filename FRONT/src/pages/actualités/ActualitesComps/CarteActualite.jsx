// témi kergastel
import { Link } from "react-router-dom";
import { imagesApi } from "../../../services/api";
import placeholder from "../../../images/placeholder.webp";

// Carte d'une actualité avec image de couverture comme première image
export default function CarteActualite({ actualite }) {
    const idCouverture = actualite.idsIMG[0];
    const date = new Date(actualite.datePublication).toLocaleDateString("fr-FR", { dateStyle: "long" });
    // Extrait du contenu sans les liens et les gras/titres
    const extrait = actualite.contenu?.replace(/\[(.+?)\]\(.+?\)/g, "$1").replace(/[*#]/g, "");

    return (
        <Link
            to={`/MMI/actus/${actualite.idActualite}`}
            className="overflow-hidden rounded-lg border border-slate-200 bg-white transition duration-500 ease-out hover:shadow-[0_22px_40px_-22px_rgba(0,0,0,0.55)] motion-safe:hover:-translate-y-1.5 motion-safe:hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mmi-bleu"
        >
            <img
                src={idCouverture ? imagesApi.fichier(idCouverture) : placeholder}
                alt=""
                className="aspect-video w-full object-cover"
            />
            <div className="p-5">
                <time dateTime={actualite.datePublication} className="text-sm text-gray-600">{date}</time>
                <h2 className="mt-1 line-clamp-2 text-xl font-bold text-mmi-bleu">{actualite.titre}</h2>
                <p className="mt-2 line-clamp-3 leading-7 text-gray-600">{extrait}</p>
            </div>
        </Link>
    );
}