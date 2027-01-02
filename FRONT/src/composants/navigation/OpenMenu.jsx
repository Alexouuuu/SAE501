import { TiThMenu, TiTimes } from "react-icons/ti";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import BubbleMenu from "./BubbleMenu";

// Le bouton n'apparaît qu'après un certain défilement, pour ne rien masquer en haut de page
const SEUIL = 400;

function suivreDefilement(callback) {
    window.addEventListener("scroll", callback, { passive: true });
    return () => window.removeEventListener("scroll", callback);
}

// Bouton flottant qui ouvre le menu en bulles
export default function OpenMenu() {
    const visible = useSyncExternalStore(suivreDefilement, () => window.scrollY > SEUIL);
    const [ouvert, setOuvert] = useState(false);
    const boutonRef = useRef(null);

    // Échap ferme le menu et rend le focus au bouton
    useEffect(() => {
        if (!ouvert) return;

        function fermerAuClavier(event) {
            if (event.key !== "Escape") return;
            setOuvert(false);
            boutonRef.current?.focus();
        }

        document.addEventListener("keydown", fermerAuClavier);
        return () => document.removeEventListener("keydown", fermerAuClavier);
    }, [ouvert]);

    // Le bouton reste affiché tant que le menu est ouvert, pour pouvoir le refermer
    if (!visible && !ouvert) return null;

    const Icone = ouvert ? TiTimes : TiThMenu;

    return (
        <>
            <div className="fixed bottom-24 md:bottom-40 right-6 z-1001 rounded-full border border-black/50 bg-white p-1">
                <button
                    ref={boutonRef}
                    type="button"
                    aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
                    aria-expanded={ouvert}
                    aria-controls="menu-bulles"
                    onClick={() => setOuvert(!ouvert)}
                    className="group flex h-12 w-12 items-center justify-center rounded-full bg-[#2f2a85] cursor-pointer text-white shadow-lg transition hover:bg-[#3c3796] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003b71]"
                >
                    <Icone aria-hidden="true" className="transform transition-transform duration-300 group-hover:scale-140" />
                </button>
            </div>

            <BubbleMenu id="menu-bulles" open={ouvert} onClose={() => setOuvert(false)} />
        </>
    )
}
