import { FaBicycle, FaBus, FaCar } from "react-icons/fa";
import { HiArrowLongRight } from "react-icons/hi2";

import imgVoiture from "../../../images/contact/transport-voiture.webp";
import imgCommun from "../../../images/contact/transport-commun.webp";
import imgVelo from "../../../images/contact/transport-velo.webp";

// Itinéraire Google Maps vers l'IUT selon le mode de transport
const ADRESSE_IUT = "17 Rue Jablinot, 77100 Meaux";
const itineraire = (mode) =>
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ADRESSE_IUT)}&travelmode=${mode}`;

// illustration : image optionnelle (import d'un .svg/.webp) ; sans image, la grande icône sert d'illustration
const MODES = [
    {
        id: "voiture",
        titre: "Voiture / Covoiturage",
        Icone: FaCar,
        illustration: imgVoiture,
        infos: [
            "Accès par la N3 ou l'A140 (depuis l'A4)",
            "Pas de parking visiteurs à l'IUT",
            "Parkings publics à proximité",
            "Covoiturage conseillé",
        ],
        lien: itineraire("driving"),
        labelLien: "Itinéraire en voiture",
    },
    {
        id: "transports",
        titre: "Transports en commun",
        sousTitre: "Gare de Meaux",
        Icone: FaBus,
        illustration: imgCommun,
        infos: [
            "Transilien ligne P depuis Paris Gare de l'Est",
            "Bus depuis la gare de Meaux",
            "Horaires sur Île-de-France Mobilités",
        ],
        lien: itineraire("transit"),
        labelLien: "Itinéraire en transports en commun",
    },
    {
        id: "velo",
        titre: "Vélos / Trottinettes",
        Icone: FaBicycle,
        illustration: imgVelo,
        infos: [
            "Location longue durée Véligo (vélo électrique)",
            "Itinéraire cyclable calculé sur Google Maps",
        ],
        lien: itineraire("bicycling"),
        labelLien: "Itinéraire à vélo",
    },
];

export default function Transport() {
    return (
        <section aria-labelledby="transport-titre" className="px-5 py-16 sm:px-8 sm:py-20">
            <div className="relative mx-auto max-w-7xl pb-10 sm:pb-14">
                {/* Cadre décoratif : plus étroit que les cartes, qui débordent dessus */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 inset-x-4 border border-mmi-vert/60 sm:inset-x-10 lg:inset-x-16"
                />

                {/* Titre placé à l'intérieur du cadre (padding aligné sur ses bords) */}
                <div className="relative px-8 pt-10 sm:px-16 sm:pt-12 lg:px-24">
                    <h2
                        id="transport-titre"
                        className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl"
                    >
                        Comment venir à l'IUT ?
                    </h2>
                    <div
                        aria-hidden="true"
                        className="mt-3 h-1 w-16 rounded-full bg-mmi-bleu-profond"
                    />
                </div>

                <ul className="relative mt-10 grid gap-10 md:grid-cols-3 md:gap-5">
                    {MODES.map(({ id, titre, sousTitre, Icone, fond, illustration, infos, lien, labelLien }) => (
                        <li key={id} className="flex flex-col">
                            <article className="flex flex-1 flex-col overflow-hidden bg-mmi-bleu-fonce text-white rounded-lg">
                                <div className={`flex aspect-4/3 items-center justify-center bg-white`}>
                                    {illustration ? (
                                        <img src={illustration} alt="" className="h-full w-full object-cover" />
                                    ) : (
                                        <Icone aria-hidden="true" className="h-2/5 w-auto text-mmi-bleu-profond/25" />
                                    )}
                                </div>

                                <div className="flex flex-1 flex-col px-7 pb-6 pt-9">
                                    <h3 className="text-xl font-bold sm:text-2xl">{titre}</h3>
                                    {sousTitre && (
                                        <p className="mt-1 text-sm font-semibold">
                                            <span aria-hidden="true">→ </span>
                                            <span className="underline underline-offset-2">{sousTitre}</span>
                                        </p>
                                    )}
                                    <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-white/90 marker:text-mmi-vert-clair sm:text-base">
                                        {infos.map((info) => (
                                            <li key={info}>{info}</li>
                                        ))}
                                    </ul>

                                    <a
                                        href={lien}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`${labelLien} vers l'IUT (Google Maps)`}
                                        className="group mt-auto self-end pt-8 text-mmi-vert-clair focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                                    >
                                        <HiArrowLongRight
                                            aria-hidden="true"
                                            className="h-7 w-7 transition-transform duration-300 group-hover:translate-x-1"
                                        />
                                    </a>
                                </div>
                            </article>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
