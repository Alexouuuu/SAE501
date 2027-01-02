// témi kergastel
import { useLayoutEffect, useRef } from "react";
import { ScrollSmoother } from "gsap/ScrollSmoother";

// Quand le formulaire se ferme, remonte au titre de la section admin, là où s'affiche le message de succès.
// Renvoie la ref à poser sur le <form>.
export default function useRetourEnHaut() {
    const formRef = useRef(null);

    useLayoutEffect(() => {
        const formulaire = formRef.current;
        const section = formulaire.closest("section");

        function remonter() {
            // Rien à faire si le formulaire est encore affiché ou si on a quitté la section
            if (formulaire.isConnected || !section.isConnected) return;
            ScrollSmoother.get()?.scrollTo(section, false, "top 32px");
        }

        // Deux images d'attente : pendant la première, ScrollSmoother recale la page raccourcie tout en bas
        return () => {
            requestAnimationFrame(() => requestAnimationFrame(remonter));
        };
    }, []);

    return formRef;
}
