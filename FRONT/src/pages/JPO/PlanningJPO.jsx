import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import BannerHead from "../../composants/miseEnPage/bannerHead";
import Loading from "../../composants/animations/loading";
import MotifsCotes from "../../composants/miseEnPage/motifsCotes";

import "./JPO.css";

import usePlanningJPO from "./usePlanningJPO";
import EnTetePlanning from "./JPOPlanningComps/EnTetePlanning";
import CreneauPlanning from "./JPOPlanningComps/CreneauPlanning";
import ProgrammeVide from "./JPOPlanningComps/ProgrammeVide";

export default function JPOPlanning() {
  // Données et actions : voir usePlanningJPO.js
  const planning = usePlanningJPO();
  const { creneaux, chargement, erreur } = planning;

  return (
    <section className="flex min-h-screen flex-col">
      <TitreProps titre="Programme de la JPO" />
      <BannerHead />
      <Filarial titrePage="Programme de la JPO" />

      <EnTetePlanning
        jpos={planning.jpos}
        jpo={planning.jpo}
        onChoisirJpo={planning.choisirJpo}
        activites={chargement || erreur ? null : planning.activites} // null = programme pas encore disponible
        inscriptions={planning.inscriptions}
        inscriptionJpo={planning.inscriptionJpo}
        onInscrireJpo={planning.inscrireJpo}
      />

      <div className="relative flex-1">
        <MotifsCotes />

        <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
          {chargement && <Loading />}
          {!chargement && creneaux.length === 0 && <ProgrammeVide />}

          {creneaux.map((creneau) => (
            <CreneauPlanning
              key={creneau.cle}
              creneau={creneau}
              inscriptions={planning.inscriptions}
              inscriptionJpo={planning.inscriptionJpo}
              onInscrire={planning.inscrire}
              onAnnuler={planning.annuler}
            />
          ))}

          {/* À faire : pagination si le programme devient long ? */}
        </div>
      </div>
    </section>
  );
}
