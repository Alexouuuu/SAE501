import Bouton from "../../../composants/boutons/Bouton";
import { CHAMP } from "../ComposantsGestionJPO/outilsJpo";

// La première image est la couverture, les autres sont supplémentaires
export default function ImagesActualite({ images, onChange }) {
    function ajouter(event) {
        const nouvelles = [...event.target.files].map((fichier) => ({ fichier, url: URL.createObjectURL(fichier) }));
        onChange([...images, ...nouvelles]);
        event.target.value = "";
    }

    return (
        <div>
            <label className="text-sm font-medium">
                Images
                <input
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    multiple
                    onChange={ajouter}
                    className={`${CHAMP} cursor-pointer file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2`}
                />
            </label>
            <p className="mt-1 text-xs text-slate-500">
                JPEG, PNG, GIF ou WebP, jusqu'à 10 Mo par image. La première sert de couverture.
            </p>

            <ul className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {images.map((image, position) => (
                    <li key={image.url} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                        <img src={image.url} alt={`Image ${position + 1}`} className="aspect-video w-full object-cover" />
                        <div className="flex flex-wrap items-center justify-between gap-2 p-2">
                            {position === 0 ? (
                                <span className="px-1 text-sm font-semibold text-mmi-vert">Couverture</span>
                            ) : (
                                <Bouton onClick={() => onChange([image, ...images.filter((i) => i !== image)])}>
                                    Mettre en couverture
                                </Bouton>
                            )}
                            <Bouton variante="danger" onClick={() => onChange(images.filter((i) => i !== image))}>
                                Retirer
                            </Bouton>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}