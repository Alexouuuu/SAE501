import { useEffect, useRef, useState } from "react";
import { FaPause, FaPlay } from "react-icons/fa";

import video from "../../../images/videos/VideoLandingJPO.mp4";

export default function JPOHero() {
    const videoRef = useRef(null);
    const [enLecture, setEnLecture] = useState(false);

    const basculerLecture = () => {
        const lectureVid = videoRef.current;
        if (!lectureVid) return;
        if (lectureVid.paused) {
            lectureVid.play().catch(() => {});
        } else {
            lectureVid.pause();
        }
    };

    // certains navigateurs bloquent l'autoplay.   On met donc le muet et on relance la lecture au montage.
    useEffect(() => {
        const lectureVid = videoRef.current;
        if (!lectureVid) return;
        lectureVid.defaultMuted = true;
        lectureVid.muted = true;
        lectureVid.setAttribute("muted", "");
        lectureVid.play().catch(() => {
            // lecture refusée en  mode économie d'énergie
        });
    }, []);

    return (
        <header className="relative isolate flex min-h-[70svh] w-full items-center overflow-hidden py-20 sm:py-24 bg-black">
            <video
                ref={videoRef}
                src={video}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                disablePictureInPicture
                disableRemotePlayback
                aria-hidden="true"
                tabIndex={-1}
                onPlay={() => setEnLecture(true)}
                onPause={() => setEnLecture(false)}
                className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover object-center"
            />
           
            {/* Voile uni sur petit écran (le texte couvre toute la largeur), dégradé depuis la gauche sur grand écran */}
            <div className="absolute inset-0 -z-10 bg-[#2f2a85]/60 lg:bg-transparent lg:bg-linear-to-r lg:from-[#2f2a85]/60 lg:via-[#2f2a85]/40 lg:to-[#2f2a85]/20" />

            <div className="mx-auto w-full max-w-[100rem] px-6 text-left text-white sm:px-10 md:px-16">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/90">
                    Université Gustave Eiffel - Meaux
                </p>
                <h1 className="mt-5 max-w-4xl text-balance text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl xl:text-[5.25rem] 2xl:text-8xl">
                    JPO 2026
                    <span className="mt-3 block text-2xl font-bold tracking-normal sm:text-3xl xl:text-4xl">
                        Venez à notre rencontre.
                    </span>
                </h1>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg xl:text-xl">
                    Une occasion simple et conviviale de découvrir nos activités et nos formations.
                </p>
            </div>

            <button
                type="button"
                onClick={basculerLecture}
                aria-label={enLecture ? "Mettre la vidéo en pause" : "Lire la vidéo"}
                className="absolute bottom-4 right-4 flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/70 text-white backdrop-blur-sm transition hover:bg-[#2f2a85] focus-visible:outline-2 cursor-pointer focus-visible:outline-offset-4 focus-visible:outline-white sm:bottom-6 sm:right-6"
            >
                {enLecture ? (
                    <FaPause aria-hidden="true" className="h-4 w-4" />
                ) : (
                    <FaPlay aria-hidden="true" className="ml-0.5 h-4 w-4" />
                )}
            </button>
        </header>
    );
}
