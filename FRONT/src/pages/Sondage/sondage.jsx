import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";

// sondage de fin de jpo accessible que via un "mail ou par le compte"
// l'utilisateur rendre des infos et ensuite réponds aux question avant de soumettre le formulaire

export default function Sondage() {
    return (
        <section className="min-h-screen">
            <TitreProps titre={"Sondage JPO"}></TitreProps>
            <Filarial titrePage={"Sondage JPO"} />
        </section>
    );
}