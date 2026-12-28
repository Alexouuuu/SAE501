import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import BannerHead from "../../composants/miseEnPage/bannerHead";
import ArticleDetails from "./ArticleDetails";

// Page des actualités (contenu à venir)
export default function Actualites() {
    return (
        <section>
            <TitreProps titre={"Actualités MMI"}></TitreProps>
            <BannerHead />
            <Filarial titrePage={"Actualités MMI"} />
            <div>
                <p>Actualités MMI</p>
            </div>
        </section>
    )
}