// témi kergastel
import { useLayoutEffect } from "react";
import { ScrollSmoother } from "gsap/ScrollSmoother";

// À appeler dans un formulaire : quand il se ferme, la page revient là où elle était à son ouverture
export default function useRetourPosition() {
    useLayoutEffect(() => {
        const position = window.scrollY;
        const page = window.location.pathname;

        return () => {
            requestAnimationFrame(() => {
                if (window.location.pathname === page) ScrollSmoother.get()?.scrollTo(position, false);
            });
        };
    }, []);
}