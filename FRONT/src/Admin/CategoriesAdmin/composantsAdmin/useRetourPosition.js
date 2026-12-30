import { useLayoutEffect } from "react";
import { ScrollSmoother } from "gsap/ScrollSmoother";

// À appeler dans un formulaire : quand il se ferme, la page revient là où elle était à son ouverture
export default function useRetourPosition() {
    useLayoutEffect(() => {
        const position = window.scrollY;
        const page = window.location.pathname;

        return () => {
            requestAnimationFrame(() => {
                // Si on a changé de page entre-temps, on ne fait rien
                if (window.location.pathname === page) ScrollSmoother.get()?.scrollTo(position, false);
            });
        };
    }, []);
}