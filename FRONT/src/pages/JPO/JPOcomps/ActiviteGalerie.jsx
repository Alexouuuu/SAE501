import { useState } from "react";
import placeholder from "../../../images/placeholder.webp";

// Image introuvable : on affiche l'image par défaut
function remplacerImage(event) {
    if (!event.currentTarget.src.endsWith(placeholder)) event.currentTarget.src = placeholder;
}

// Grande photo, et miniatures en dessous s'il y en a plusieurs
// images : liste d'adresses
export default function ActiviteGalerie({ images, titre }) {
    const [index, setIndex] = useState(0);
    const total = images.length;

    return (
        <div className="mb-8">
            {/* Cadre bleu MMI foncé autour de la grande photo seulement : la marge intérieure est remplie de bleu */}
            <div className="rounded-lg bg-mmi-bleu-fonce p-2">
                <img
                    key={index}
                    src={images[index]}
                    onError={remplacerImage}
                    alt={total > 1 ? `${titre}, photo ${index + 1} sur ${total}` : titre}
                    className="aspect-video w-full rounded-md bg-gray-100 object-cover"
                />
            </div>

            {total > 1 && (
                <ul className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {images.map((image, position) => (
                        <li key={position}>
                            <button
                                type="button"
                                onClick={() => setIndex(position)}
                                aria-label={`Voir la photo ${position + 1} sur ${total}`}
                                aria-pressed={position === index}
                                className={`block w-full cursor-pointer overflow-hidden rounded-md border-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3c3792] ${
                                    position === index ? "border-[#212684]" : "border-transparent opacity-70 hover:opacity-100"
                                }`}
                            >
                                <img
                                    src={image}
                                    onError={remplacerImage}
                                    alt=""
                                    loading="lazy"
                                    className="aspect-4/3 w-full bg-gray-100 object-cover"
                                />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
