import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import BannerHead from "../../composants/miseEnPage/bannerHead";
import PlanIUT from "./PlanIUT";

export default function VisiteGuidee() {
    return (
        <section>
            <TitreProps titre={"Visite Guidée"} />
            <BannerHead />
            <Filarial titrePage={"Visite Guidée"} />
            <PlanIUT />
        </section>
    )
}