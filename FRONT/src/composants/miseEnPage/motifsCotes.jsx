// Motifs svg décoratifs sur les côtés.
import patternGauche from "../../images/svg/pattern-side-left.svg";
import patternDroite from "../../images/svg/pattern-side.svg";

const ECHELLE = 0.85;
const TAILLE = `${720 * ECHELLE}px ${1020 * ECHELLE}px`;

// Placement par défaut : la marge hors du max-w-7xl.
// -bottom-2 : passe sur la petite barre (8 px) en haut du footer, pour le toucher
const PLACEMENT_PAGE = "top-0 -bottom-2 hidden w-[calc((100%-80rem)/2)] xl:block";

export function Motif({ cote, className = PLACEMENT_PAGE }) {
    const gauche = cote === "gauche";
    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none absolute ${gauche ? "left-0" : "right-0"} ${className}`}
            style={{
                backgroundImage: `url(${gauche ? patternGauche : patternDroite})`,
                backgroundSize: TAILLE,
                backgroundRepeat: "repeat-y",
                backgroundPosition: gauche ? "left top" : "right top",
                maskImage: `linear-gradient(to ${gauche ? "right" : "left"}, #000 35%, transparent 80%)`,
            }}
        />
    );
}

export default function MotifsCotes() {
    return (
        <>
            <Motif cote="gauche" />
            <Motif cote="droite" />
        </>
    );
}
