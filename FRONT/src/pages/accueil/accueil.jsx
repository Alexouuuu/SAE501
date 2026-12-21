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
import useFadeInOnScroll from "../../composants/animations/useFadeInOnScroll";

export default function Accueil() {
    const accueilRef = useRef(null);

    useFadeInOnScroll(accueilRef);

    return (
        <section ref={accueilRef}>
            <TitreProps titre={"Accueil"} />
            {/* Bannière : photo de l'IUT, date de la JPO et boutons */}
            <LandingAccueil />

            <Espacement />

            <div className="fadeInOnScroll">
                {/* Le parcours enseigné à Meaux */}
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
                {/* Teaser de la visite virtuelle */}
                <VisiteVirtuelleTeaser />
            </div>

            <Espacement />

            <div className="fadeInOnScroll">
                <SeparatorHaut />
                {/* Projets étudiants + actualités */}
                <ProjetsActualites />
                <SeparatorBas />
            </div>

            <Espacement />

            <div className="fadeInOnScroll">
                {/* Questions fréquentes */}
                <FAQ />
            </div>
        </section>
    )
}