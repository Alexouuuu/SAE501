import { useState } from "react";
import { FaChevronUp, FaChevronDown } from "react-icons/fa";
import { etages } from "./planEtages";

// Bouton rond pour changer d'étage
function Fleche({ icone: Icone, label, onClick, disabled }) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            className="p-3 rounded-full bg-blue-900 text-white disabled:opacity-30 cursor-pointer"
        >
            <Icone />
        </button>
    );
}

// Plan interactif : on change d'étage et on clique sur une salle pour afficher son nom
export default function PlanIUT() {
    // Rez-de-chaussée par défaut
    const [indexEtage, setIndexEtage] = useState(1);
    const [salle, setSalle] = useState(null);

    const etage = etages[indexEtage];
    const [x, y, largeur, hauteur] = etage.viewBox;

    // sens : +1 pour monter, -1 pour descendre
    const changerEtage = (sens) => {
        setIndexEtage((i) => i + sens);
        setSalle(null);
    };

    return (
        <div className="flex gap-6 items-start max-w-6xl mx-auto p-4">
            {/* Choix de l'étage */}
            <div className="flex flex-col items-center gap-2">
                <Fleche icone={FaChevronUp} label="Étage supérieur" onClick={() => changerEtage(1)} disabled={indexEtage === etages.length - 1} />
                <span className="font-bold text-center text-white w-24 h-12 flex items-center justify-center">{etage.nom}</span>
                <Fleche icone={FaChevronDown} label="Étage inférieur" onClick={() => changerEtage(-1)} disabled={indexEtage === 0} />
            </div>

            {/* Plan : chaque salle est un rectangle cliquable */}
            <div className="flex-1">
                <svg viewBox={etage.viewBox.join(" ")} className="w-full h-auto max-h-[70vh] bg-white rounded-lg shadow">
                    <image href={etage.image} x={x} y={y} width={largeur} height={hauteur} />
                    {etage.salles.map((s) => (
                        <rect
                            key={s.nom}
                            x={s.x}
                            y={s.y}
                            width={s.w}
                            height={s.h}
                            onClick={() => setSalle(s)}
                            className={`cursor-pointer transition-colors ${
                                salle === s ? "fill-blue-600/50" : "fill-blue-400/15 hover:fill-blue-400/40"
                            }`}
                        >
                            <title>{s.nom}</title>
                        </rect>
                    ))}
                </svg>

                <p className="mt-4 text-center text-white text-xl font-bold min-h-8">
                    {salle ? salle.nom : <span className="text-base font-normal opacity-70">Cliquez sur une salle</span>}
                </p>
            </div>
        </div>
    );
}
