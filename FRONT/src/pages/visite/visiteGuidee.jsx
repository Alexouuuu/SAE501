import TitreProps from "../../composants/titreProps";
import Filarial from "../../composants/filArial";
import BannerHead from "../../composants/bannerHead";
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