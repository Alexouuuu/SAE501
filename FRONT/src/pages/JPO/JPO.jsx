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

import { useRef } from "react";
import useFadeInOnScroll from "../../composants/animations/useFadeInOnScroll";

// Page de présentation de la JPO
export default function JPO() {
    const JPORef = useRef(null);

    useFadeInOnScroll(JPORef);

    return (
        <section ref={JPORef}>
            <TitreProps titre={"JPO"} />
            <JPOHero />
            <Filarial titrePage={"Journée Portes Ouvertes"} />

            {/* Pas de fondu : visible dès l'arrivée */}
            <JPOInfos />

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