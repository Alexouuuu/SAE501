// maxime derènes

// Sections
import LandingAccueil from "./pageAccueilComps/landingAccueil"
import FAQ from "./pageAccueilComps/FAQ";
import PrecisionFormation from "./pageAccueilComps/PrecisionFormation";
import ProjetsActualites from "./pageAccueilComps/ProjetsActualites";
import VisiteVirtuelleTeaser from "./pageAccueilComps/visitevirtuelleteaser";
import VideoIUT from "./pageAccueilComps/videoIUT";

// Mise en page
import TitreProps from "../../composants/miseEnPage/titreProps";
import Espacement from "../../composants/miseEnPage/espacement"

import SeparatorHaut from "../../composants/miseEnPage/separatorhaut";
import SeparatorBas from "../../composants/miseEnPage/separatorbas";

import { useRef } from "react";
import useFadeInOnScroll from "../../composants/logique/useFadeInOnScroll";

export default function Accueil() {
    const accueilRef = useRef(null);

    useFadeInOnScroll(accueilRef);

    return (
        <section ref={accueilRef}>
            <TitreProps titre={"Accueil"} />
            <LandingAccueil />

            <Espacement />

            <div className="fadeInOnScroll">
                <PrecisionFormation />
            </div>

            <Espacement />

            <div className="fadeInOnScroll">
                <SeparatorHaut />
                <VideoIUT />
                <SeparatorBas />
            </div>

            <Espacement />

            <div className="fadeInOnScroll">
                <VisiteVirtuelleTeaser />
            </div>

            <Espacement />

            <div className="fadeInOnScroll">
                <SeparatorHaut />
                <ProjetsActualites />
                <SeparatorBas />
            </div>

            <Espacement />

            <div className="fadeInOnScroll">
                <FAQ />
            </div>
        </section>
    )
}