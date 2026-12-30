// témi kergastel (à faire)
import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import BannerHead from "../../composants/miseEnPage/bannerHead";
import img1 from "../../images/actualités/portes_ouvertes.webp";

const contenu = (
    <>
    </>
)

const auteur = "Témi Kergastel"
const titre = "Journée portes ouvertes"
const imgUrl = img1

// À faire : recevoir titre, auteur, imgUrl et contenu en props
export default function ArticleDetails({idArticle, datePublication }){
    return(
        <section>
            <TitreProps titre={titre} />
            <BannerHead />
            <Filarial titrePage={titre} parent={{ nom: "Actualités", url: "/MMI/actus" }} />
            <div>
                <p>Article (placeholder)</p>
                <h1>{titre}</h1>
                <span>par {auteur}, le {datePublication}</span>
                <div>{imgUrl}</div>
                <p>{contenu}</p>
            </div>
        </section>
    )
}