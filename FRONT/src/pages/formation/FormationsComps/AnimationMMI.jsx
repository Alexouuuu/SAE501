// maxime derènes

import { useEffect, useRef } from "react";
import { FaCode, FaPenFancy } from "react-icons/fa6";
import { MdOutlineVideoLibrary } from "react-icons/md";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

import img1 from "../../../images/paccueil/devweb.webp"
import img2 from "../../../images/paccueil/creationgraphique.webp"
import img3 from "../../../images/paccueil/audiovisuel.webp"

// Titre d'intro découpé en mots (affichés un par un) et ses « ? » décoratifs
const introWords = "C’est quoi la formation MMI ?".split(" ");
const introDecorations = [
    { symbol: "?", position: "left-0 top-0 text-3xl text-mmi-vert sm:-left-12 sm:-top-8 sm:text-7xl" },
    { symbol: "?", position: "left-1/2 -top-1 -translate-x-1/2 -rotate-12 text-2xl text-mmi-bleu-profond sm:left-1/4 sm:-top-16 sm:translate-x-0 sm:text-6xl" },
    { symbol: "?", position: "bottom-0 left-0 rotate-12 text-3xl text-mmi-bleu-profond sm:-bottom-8 sm:-left-10 sm:text-6xl" },
    { symbol: "?", position: "right-0 top-0 -rotate-12 text-3xl text-mmi-vert sm:-right-12 sm:-top-8 sm:text-7xl" },
    { symbol: "?", position: "bottom-0 right-0 -rotate-12 text-3xl text-mmi-vert sm:-right-12 sm:-bottom-8 sm:text-7xl" },
];

// Une diapo par grand domaine enseigné
const enseign = [
    {
        id: 1,
        logo: <FaCode />,
        matiere: "Développement web",
        soustitre: "et intégration",
        description: "Concevoir et réaliser des sites web et des applications interactives en mobilisant les langages du web et les bonnes pratiques d'intégration.",
        image: img1
    },
    {
        id: 2,
        logo: <FaPenFancy />,
        matiere: "Création graphique",
        soustitre: "et infographie",
        description: "Maîtriser les fondamentaux du design visuel, élaborer une charte graphique et créer des supports de communication numérique.",
        image: img2
    },
    {
        id: 3,
        logo: <MdOutlineVideoLibrary />,
        matiere: "Audiovisuel",
        soustitre: "et production numérique",
        description: "Écrire un scénario, réaliser un tournage, monter des vidéos et créer des effets visuels en maîtrisant toute la chaîne de production audiovisuelle.",
        image: img3
    },
];

const PAUSE = 0.8;      // temps de lecture d'une diapo
const TRANSITION = 1;   // passage d'une diapo à la suivante

export default function Enseignements() {
    const sectionRef = useRef(null);
    const introRef = useRef(null);
    const introWordsRef = useRef([]);
    const introDecorRef = useRef([]);
    const slidesRef = useRef([]);
    const imagesRef = useRef([]);
    const progressionRef = useRef(null);
    const barresRef = useRef([]);

    useEffect(() => {
        const section = sectionRef.current;
        const slides = slidesRef.current.filter(Boolean);
        if (!section || slides.length === 0) return;

        const mm = gsap.matchMedia();

        // Seulement si le système ne demande pas moins d'animations
        mm.add("(prefers-reduced-motion: no-preference)", () => {

            const intro = introRef.current;
            const mots = introWordsRef.current.filter(Boolean);
            const decorations = introDecorRef.current.filter(Boolean);
            const images = imagesRef.current.filter(Boolean);
            const barres = barresRef.current.filter(Boolean);

            // Éléments de texte de chaque diapo
            const textes = slides.map((slide) => slide.querySelectorAll("[data-anim]"));

            // États de départ
            gsap.set(mots, { autoAlpha: 0, y: 24 });
            gsap.set(decorations, { autoAlpha: 0, y: 16, scale: 0.6 });
            gsap.set(slides, { clipPath: (index) => (index === 0 ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 0% 100%)") });
            gsap.set(images, { scale: 1.15 });
            gsap.set(textes.flatMap((liste) => [...liste]), { autoAlpha: 0, y: 40 });
            gsap.set(progressionRef.current, { autoAlpha: 0 });
            gsap.set(barres, { scaleX: 0, transformOrigin: "left center" });

            // Section épinglée : le défilement fait avancer la timeline
            const tl = gsap.timeline({
                scrollTrigger: {
                    id: "animation-mmi",
                    trigger: section,
                    start: "top top",
                    end: () => `+=${window.innerHeight * slides.length}`,
                    pin: true,
                    scrub: 1,
                    anticipatePin: 1,
                    invalidateOnRefresh: true,
                },
            });

            // Les mots du titre apparaissent un par un, avec leur décoration
            mots.forEach((mot, index) => {
                tl.to([mot, decorations[index]].filter(Boolean), {
                    autoAlpha: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.3,
                    ease: "none",
                }, index * 0.3);
            });

            // Moment où le dernier mot apparait
            tl.addLabel("titreComplet", mots.length * 0.3);

            // L'intro s'efface et la première diapo apparaît
            tl.to(intro, { autoAlpha: 0, duration: 0.8, ease: "none" }, ">+=0.4");
            tl.to(images[0], { scale: 1, duration: 1.2, ease: "power2.out" }, "<");
            tl.to(textes[0], { autoAlpha: 1, y: 0, stagger: 0.15, duration: 0.5, ease: "power2.out" }, "<+=0.3");
            tl.to(progressionRef.current, { autoAlpha: 1, duration: 0.4, ease: "none" }, "<");

            slides.forEach((slide, index) => {
                // Temps de lecture : la barre de la diapo se remplit
                tl.to(barres[index], { scaleX: 1, duration: PAUSE, ease: "none" });

                const suivante = slides[index + 1];
                if (!suivante) return;

                const label = `diapo-${index + 1}`;
                tl.addLabel(label);

                // La diapo suivante s'ouvre de droite à gauche…
                tl.to(suivante, { clipPath: "inset(0% 0% 0% 0%)", duration: TRANSITION, ease: "power2.inOut" }, label);
                // …pendant que l'image précédente glisse un peu vers la gauche (parallaxe)
                tl.to(images[index], { xPercent: -15, duration: TRANSITION, ease: "power2.inOut" }, label);
                tl.to(images[index + 1], { scale: 1, duration: TRANSITION * 1.2, ease: "power2.out" }, label);
                tl.to(textes[index + 1], { autoAlpha: 1, y: 0, stagger: 0.15, duration: 0.5, ease: "power2.out" }, `${label}+=0.5`);
            });
        }, section);

        return () => mm.revert();
    }, []);

    return (
        <section
            id="decouvrir-formation"
            ref={sectionRef}
            className="relative w-full bg-mmi-bleu-profond text-white motion-safe:h-svh motion-safe:overflow-hidden"
        >
            {/* Intro : titre animé mot par mot */}
            <div
                ref={introRef}
                className="z-20 flex items-center justify-center bg-white px-6 py-20 text-center text-slate-950 sm:px-10 motion-safe:absolute motion-safe:inset-0 motion-safe:py-0"
            >
                <div className="relative w-full max-w-7xl px-8 py-12 sm:px-0 sm:py-0">
                    {introDecorations.map((decoration, index) => (
                        <span
                            key={`decoration-${index}`}
                            ref={(element) => (introDecorRef.current[index] = element)}
                            aria-hidden="true"
                            className={`pointer-events-none absolute z-10 inline-block font-bold motion-safe:opacity-0 ${decoration.position}`}
                        >
                            {decoration.symbol}
                        </span>
                    ))}

                    <h2
                        aria-label="C’est quoi la formation MMI ?"
                        className="relative text-3xl font-extrabold leading-tight tracking-tight sm:text-6xl md:text-7xl lg:text-8xl"
                    >
                        {introWords.map((word, index) => (
                            <span
                                key={`${word}-${index}`}
                                ref={(element) => (introWordsRef.current[index] = element)}
                                aria-hidden="true"
                                className="mr-[0.22em] inline-block motion-safe:opacity-0"
                            >
                                {word}
                            </span>
                        ))}
                    </h2>
                </div>
            </div>

            {/* Diapos des enseignements */}
            {enseign.map((enseignement, index) => (
                <article
                    key={enseignement.id}
                    ref={(el) => (slidesRef.current[index] = el)}
                    style={{ zIndex: index + 1 }}
                    className="relative flex min-h-[80svh] w-full min-w-0 flex-col justify-between overflow-hidden p-5 pb-14 sm:p-8 sm:pb-20 md:p-14 md:pb-24 lg:p-20 lg:pb-28 motion-safe:absolute motion-safe:inset-0 motion-safe:min-h-0"
                >
                    <div className="absolute inset-0 z-0 overflow-hidden">
                        <img
                            ref={(el) => (imagesRef.current[index] = el)}
                            src={enseignement.image}
                            alt=""
                            className="h-full w-full object-cover"
                        />
                    </div>
                    {/* Dégradé sombre pour la lisibilité du texte */}
                    <div aria-hidden="true" className="absolute inset-0 z-0 bg-linear-to-b from-black/65 via-black/15 to-black/80" />

                    <div className="relative z-10 flex min-w-0 max-w-full flex-col items-start">
                        <span
                            data-anim
                            aria-hidden="true"
                            className="flex h-12 w-12 items-center justify-center rounded-full bg-mmi-vert text-2xl sm:h-14 sm:w-14"
                        >
                            {enseignement.logo}
                        </span>
                        <h3
                            data-anim
                            className="mt-4 max-w-full wrap-break-word text-[clamp(1.75rem,9vw,2.5rem)] font-extrabold leading-tight tracking-tight [text-shadow:0_2px_24px_rgb(0_0_0/0.45)] sm:text-6xl sm:leading-none md:text-7xl lg:text-8xl"
                        >
                            {enseignement.matiere}
                        </h3>
                        {enseignement.soustitre && (
                            <p data-anim className="mt-2 text-base font-light text-white/85 sm:text-xl lg:text-3xl">
                                {enseignement.soustitre}
                            </p>
                        )}
                    </div>

                    <div className="relative z-10 pr-3 mt-auto w-full sm:ml-auto sm:max-w-lg sm:text-right lg:max-w-2xl">
                        <p data-anim className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-white/85 sm:mb-4 sm:text-sm sm:tracking-[0.25em]">
                            <strong className="text-white">En BUT MMI</strong>, on vous apprend à
                        </p>
                        <p data-anim className="text-pretty text-base font-medium leading-relaxed sm:tracking-wide md:text-lg lg:text-xl xl:text-2xl">
                            {enseignement.description}
                        </p>
                    </div>
                </article>
            ))}

            {/* Barres de progression des diapos */}
            <div
                ref={progressionRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-5 pb-5 sm:px-8 sm:pb-8 md:px-14 lg:px-20 motion-reduce:hidden"
            >
                <ol className="flex gap-3 sm:gap-5">
                    {enseign.map((enseignement, index) => (
                        <li key={enseignement.id} className="flex-1">
                            <span className="mb-2 hidden text-xs font-semibold uppercase tracking-[0.15em] text-white/80 sm:block">
                                <span className="text-white">0{index + 1}</span> {enseignement.matiere}
                            </span>
                            <span className="block h-1 overflow-hidden rounded-full bg-white/25">
                                <span
                                    ref={(el) => (barresRef.current[index] = el)}
                                    className="block h-full w-full rounded-full bg-white"
                                />
                            </span>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
