// seulement les bulles sont reprises : https://reactbits.dev/components/bubble-menu

import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { useAuth } from "../session/useAuth";

const BLEU = "#3c3792";
const VERT = "#00936e";

const ITEMS = [
    { label: "Accueil", href: "/", rotation: 8, hoverBg: VERT },
    { label: "La formation", href: "/MMI/formation", rotation: -8, hoverBg: BLEU },
    { label: "Visite virtuelle", href: "/MMI/visite-virtuelle", rotation: 8, hoverBg: VERT },
    { label: "La JPO", href: "/JPO/jpo-details", rotation: -8, hoverBg: BLEU },
    { label: "Actualités", href: "/MMI/actus", rotation: 8, hoverBg: VERT },
    { label: "Projets", href: "/MMI/projets", rotation: 8, hoverBg: BLEU },
];

// Ajoutée en dernier, seulement pour un utilisateur connecté
const MON_ESPACE = { label: "Mon espace", href: "/mon-espace", rotation: 8, hoverBg: BLEU };

export default function BubbleMenu({
    id,
    open,
    onClose,
    items,
    menuBg = "#ffffff",
    menuContentColor = BLEU,
    animationEase = "back.out(1.5)",
    animationDuration = 0.5,
    staggerDelay = 0.12,
}) {
    // Les bulles restent affichées le temps de l'animation de fermeture
    const { estConnecte } = useAuth();
    const liste = items ?? (estConnecte ? [...ITEMS, MON_ESPACE] : ITEMS);

    const [affiche, setAffiche] = useState(open);
    if (open && !affiche) setAffiche(true);

    const overlayRef = useRef(null);
    const bullesRef = useRef([]);
    const labelsRef = useRef([]);

    useLayoutEffect(() => {
        const overlay = overlayRef.current;
        const bulles = bullesRef.current.filter(Boolean);
        const labels = labelsRef.current.filter(Boolean);
        if (!overlay || !bulles.length) return;

        const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const duree = reduit ? 0 : animationDuration;
        gsap.killTweensOf([overlay, ...bulles, ...labels]);

        if (open) {
            gsap.set(bulles, { scale: 0, transformOrigin: "50% 50%" });
            gsap.set(labels, { y: 24, autoAlpha: 0 });
            gsap.fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1, duration: reduit ? 0 : 0.25 });

            bulles.forEach((bulle, i) => {
                const delai = reduit ? 0 : i * staggerDelay + gsap.utils.random(-0.05, 0.05);
                const tl = gsap.timeline({ delay: Math.max(0, delai) });
                tl.to(bulle, { scale: 1, duration: duree, ease: animationEase });
                if (labels[i]) {
                    tl.to(labels[i], { y: 0, autoAlpha: 1, duration: duree, ease: "power3.out" }, `-=${duree * 0.9}`);
                }
            });
        } else if (affiche) {
            gsap.to(labels, { y: 24, autoAlpha: 0, duration: reduit ? 0 : 0.2, ease: "power3.in" });
            gsap.to(bulles, { scale: 0, duration: reduit ? 0 : 0.2, ease: "power3.in" });
            gsap.to(overlay, {
                autoAlpha: 0,
                duration: reduit ? 0 : 0.25,
                onComplete: () => setAffiche(false),
            });
        }
    }, [open, affiche, animationEase, animationDuration, staggerDelay]);

    if (!affiche) return null;

    return (
        <>
            {/* Contournement des limites de Tailwind (repris de React Bits) */}
            <style>{`
                .bubble-menu-items .pill-list .pill-col:nth-child(4):nth-last-child(2) {
                    margin-left: calc(100% / 6);
                }
                .bubble-menu-items .pill-list .pill-col:nth-child(4):last-child {
                    margin-left: calc(100% / 3);
                }
                @media (min-width: 900px) {
                    /* Espace entre les bulles inclinées pour qu'elles ne se chevauchent pas */
                    .bubble-menu-items .pill-list {
                        row-gap: 2.5rem;
                    }
                    .bubble-menu-items .pill-list .pill-col {
                        padding: 0 0.75rem;
                    }
                    .bubble-menu-items .pill-link {
                        transform: rotate(var(--item-rot));
                    }
                    .bubble-menu-items .pill-link:hover,
                    .bubble-menu-items .pill-link:focus-visible {
                        transform: rotate(var(--item-rot)) scale(1.06);
                        background: var(--hover-bg) !important;
                        color: var(--hover-color) !important;
                    }
                    .bubble-menu-items .pill-link:active {
                        transform: rotate(var(--item-rot)) scale(.94);
                    }
                }
                @media (max-width: 899px) {
                    .bubble-menu-items {
                        padding-top: 96px;
                        padding-bottom: 112px;
                        align-items: flex-start;
                    }
                    .bubble-menu-items .pill-list {
                        row-gap: 16px;
                    }
                    .bubble-menu-items .pill-list .pill-col {
                        flex: 0 0 100% !important;
                        margin-left: 0 !important;
                        overflow: visible;
                    }
                    .bubble-menu-items .pill-link {
                        font-size: clamp(1.2rem, 3vw, 4rem) !important;
                        padding: clamp(1rem, 2vw, 2rem) 0 !important;
                        min-height: 80px !important;
                    }
                    .bubble-menu-items .pill-link:hover,
                    .bubble-menu-items .pill-link:focus-visible {
                        transform: scale(1.06);
                        background: var(--hover-bg) !important;
                        color: var(--hover-color) !important;
                    }
                    .bubble-menu-items .pill-link:active {
                        transform: scale(.94);
                    }
                }
            `}</style>

            <div
                ref={overlayRef}
                id={id}
                className="bubble-menu-items invisible fixed inset-0 z-1000 flex justify-center overflow-y-auto"
            >
                {/* Fond : un clic en dehors des bulles ferme le menu */}
                <div aria-hidden="true" onClick={onClose} className="fixed inset-0 bg-mmi-texte/40 backdrop-blur-sm" />

                <nav aria-label="Menu rapide" className="relative my-auto w-full">
                    <ul className="pill-list mx-auto m-0 flex w-full justify-center max-w-[1600px] list-none flex-wrap gap-x-0 gap-y-1 px-6">
                        {liste.map((item, idx) => (
                            <li key={item.href} className="pill-col box-border flex items-stretch justify-center flex-[0_0_calc(100%/3)]">
                                <Link
                                    to={item.href}
                                    onClick={onClose}
                                    ref={(el) => { bullesRef.current[idx] = el; }}
                                    className="pill-link relative box-border flex w-full items-center justify-center overflow-hidden whitespace-nowrap rounded-[999px] no-underline shadow-[0_4px_14px_rgba(0,0,0,0.10)] outline-none transition-[background,color] duration-300 ease-in-out"
                                    style={{
                                        "--item-rot": `${item.rotation ?? 0}deg`,
                                        "--hover-bg": item.hoverBg ?? "#f3f4f6",
                                        "--hover-color": item.hoverColor ?? "#ffffff",
                                        background: menuBg,
                                        color: menuContentColor,
                                        minHeight: "var(--pill-min-h, 160px)",
                                        padding: "clamp(1.5rem, 3vw, 8rem) 0",
                                        fontSize: "clamp(1.5rem, 4vw, 4rem)",
                                        fontWeight: 600,
                                        lineHeight: 0,
                                        willChange: "transform",
                                        height: 10,
                                    }}
                                >
                                    <span
                                        ref={(el) => { labelsRef.current[idx] = el; }}
                                        className="pill-label inline-block"
                                        style={{ willChange: "transform, opacity", height: "1.2em", lineHeight: 1.2 }}
                                    >
                                        {item.label}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </>
    );
}
