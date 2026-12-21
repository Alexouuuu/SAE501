// maxime derènes

// Sections
import AnimationMMI from "./FormationsComps/AnimationMMI";
import HeroFormation from "./FormationsComps/HeroFormation";
import DomainesFormation from "./FormationsComps/DomainesFormation";
import VideoFormation from "./FormationsComps/VideoFormation";
import OrientationFormation from "./FormationsComps/OrientationFormation";
import FAQ from "../accueil/pageAccueilComps/FAQ"
import MaterielFormation from "./FormationsComps/MaterielFormation";
import StageAlternanceFormation from "./FormationsComps/StageAlternanceFormation";

// Mise en page
import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import Espacement from "../../composants/miseEnPage/espacement";
import SeparatorHaut from "../../composants/miseEnPage/separatorhaut";
import SeparatorBas from "../../composants/miseEnPage/separatorbas";

import { useRef } from "react";
import useFadeInOnScroll from "../../composants/animations/useFadeInOnScroll";

export default function Formation() {
    const FormationRef = useRef(null);

    useFadeInOnScroll(FormationRef);

    return (
        <section className="text-gray-900" ref={FormationRef}>
            <TitreProps titre="La formation MMI" />
            <HeroFormation />
            <Filarial titrePage="La formation" />

            <AnimationMMI />

            <div className="fadeInOnScroll">
                <SeparatorHaut />
                {/* À refaire */}
                <OrientationFormation />
                <SeparatorBas />
            </div>

            <div className="fadeInOnScroll">
                <Espacement />
                <DomainesFormation />
                <Espacement />
            </div>

            <div className="fadeInOnScroll">
                <SeparatorHaut />
                <VideoFormation />
                <SeparatorBas />
            </div>

            <div className="fadeInOnScroll">
                <Espacement />
                <MaterielFormation />
                <Espacement />
            </div>

            <div className="fadeInOnScroll">
                <SeparatorHaut />
                <StageAlternanceFormation />
                <SeparatorBas />
            </div>

            <div className="fadeInOnScroll">
                <Espacement />
                <FAQ />
                <Espacement />
            </div>

        </section>
    );
}
