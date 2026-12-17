import TitreProps from "../../composants/titreProps";
import Filarial from "../../composants/filArial";
import BannerHead from "../../composants/bannerHead";

import { useParams } from "react-router-dom";
import { Evenement } from "./evenements";

export default function ActiviteDetails() {
    // L'id est au début du slug : "2-demonstration-des-projets" -> 2
    const { slug } = useParams();
    const activite = Evenement.find(({ idEvenement }) => idEvenement === Number.parseInt(slug));

    const TitreDansArial = activite?.titre ?? "Activité introuvable";

    return (
        <section>
            <TitreProps titre={"Infos Evenements"}></TitreProps>
            <BannerHead />
            <Filarial
                titrePage={TitreDansArial}
                parent={{ nom: "Programme de la JPO", url: "/JPO/planning-jpo" }}
            />



                <section className="max-w-7xl w-full mx-auto mt-5 flex flex-1 flex-col">

                </section>

        </section>
    );

    // Informations complètes sur l'activité.
    // Espace de lecture des Commentaires validés
    // Bouton d'action pour s'inscrire (redirige vers la connexion si non connecté).
}