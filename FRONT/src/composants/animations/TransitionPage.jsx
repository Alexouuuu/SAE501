// Rideau bleu avec le logo, joué à chaque changement de page.
// Ressources :
// https://gsap.com/community/forums/topic/24520-gsap-vertical-transition/
// https://gsap.com/community/forums/topic/19492-page-transition/

import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { gsap } from "gsap";
import logoBlanc from "../../images/mmi_logo_blanc.svg";

export default function TransitionPage() {
    const { pathname, state } = useLocation();
    // Pas de transition avec <Link to="..." state={{ sansTransition: true }}>
    const sansTransition = state?.sansTransition === true;

    const rideauRef = useRef(null);
    const fondRef = useRef(null);
    const logoRef = useRef(null);
    const cheminPrecedent = useRef(pathname);

    useLayoutEffect(() => {
        if (cheminPrecedent.current === pathname) return;
        cheminPrecedent.current = pathname;
        if (sansTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const rideau = rideauRef.current;
        const fond = fondRef.current;
        const logo = logoRef.current;
        gsap.killTweensOf([rideau, fond, logo]);

        const tl = gsap.timeline();
        tl.set([rideau, fond], { yPercent: 0, autoAlpha: 1 })
            .set(logo, { autoAlpha: 0, scale: 0.85, y: 0 })
            .to(logo, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "power2.out" })
            .to(logo, { autoAlpha: 0, y: -30, duration: 0.25, ease: "power2.in" }, "+=0.15")
            .to(rideau, { yPercent: -100, duration: 0.6, ease: "power3.inOut" }, "-=0.1")
            .to(fond, { yPercent: -100, duration: 0.6, ease: "power3.inOut" }, "-=0.5")
            .set([rideau, fond], { autoAlpha: 0 });

        // < 1 ralentit toute la transition, > 1 l'accélère
        tl.timeScale(1.1);

        return () => tl.kill();
    }, [pathname, sansTransition]);

    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-2000">
            <div ref={fondRef} className="invisible absolute inset-0 bg-mmi-vert" />
            <div ref={rideauRef} className="invisible absolute inset-0 flex items-center justify-center bg-mmi-bleu">
                <div ref={logoRef} className="flex flex-col items-center gap-6">
                    <img src={logoBlanc} alt="" className="h-16 w-auto sm:h-24" />
                    <span className="block size-8 animate-spin rounded-full border-[3px] border-white/25 border-t-white sm:size-10" />
                </div>
            </div>
        </div>
    );
}
