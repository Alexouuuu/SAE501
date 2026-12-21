import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import BannerHead from "../../composants/miseEnPage/bannerHead";
import ArticleDetails from "./ArticleDetails";

// Page des actualités (contenu à venir)
export default function Actualites() {
    return (
        <section>
            <TitreProps titre={"Actualités"}></TitreProps>
            <BannerHead />
            <Filarial titrePage={"Actualités"} />
            <div>
                <p>Actualités</p>
            </div>
        </section>
    )
}