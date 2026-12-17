import JPOHero from "./JPOcomps/JPOhero"
import JPOInfos from "./JPOcomps/JPOInfos";
import JPOActivites from "./JPOcomps/JPOActivites";
import FAQ from "../accueil/pageAccueilComps/FAQ"
import JPOancienne from "./JPOcomps/JPOancienne";
import JPOexplications from "./JPOcomps/JPOexplications";

import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import Espacement from "../../composants/miseEnPage/espacement"

import SeparatorHaut from "../../composants/miseEnPage/separatorhaut";
import SeparatorBas from "../../composants/miseEnPage/separatorbas";

// gsap
// idJPO
// titre
// date
// inscription possible

import { useRef } from "react";
import useFadeInOnScroll from "../../composants/animations/useFadeInOnScroll";

export default function JPO() {

    const JPORef = useRef(null);

    useFadeInOnScroll(JPORef);

    // Présentation de la page événements
    return (
        <section ref={JPORef}>
            <TitreProps titre={"JPO"} />
            <JPOHero />
            <Filarial titrePage={"Journée Portes     Ouvertes"} />

            <JPOInfos /> {/*pas besoin de l'anim car on le voit direct*/}

            <SeparatorHaut />
            <JPOexplications />
            <SeparatorBas />
            <Espacement />

            <section className="fadeInOnScroll">
                <JPOActivites />
            </section>

            <section className="fadeInOnScroll">
                <Espacement />
                <SeparatorHaut />
                <JPOancienne />
                <SeparatorBas />
                <Espacement />
            </section>



            <section className="fadeInOnScroll">
                <FAQ />
            </section>
        </section>
    );
}