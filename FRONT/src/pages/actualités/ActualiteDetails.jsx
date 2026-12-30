// témi kergastel
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi2";
import { actualitesApi } from "../../services/api";

import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import BannerHead from "../../composants/miseEnPage/bannerHead";
import MotifsCotes from "../../composants/miseEnPage/motifsCotes";
import Loading from "../../composants/animations/loading";
import ContenuActualite from "./ActualitesComps/ContenuActualite";

// Page d'une actualité (/MMI/actus/3 : slug = id de l'actualité)
export default function ActualiteDetails() {
    const { slug } = useParams();
    const [actualite, setActualite] = useState(null);
    const [erreur, setErreur] = useState("");

    useEffect(() => {
        actualitesApi.trouverPubliee(slug)
            .then(setActualite)
            .catch((e) => setErreur(
                e.status === 404
                    ? "Cette actualité n’existe pas ou n’est plus en ligne."
                    : "Impossible de charger l’actualité. Merci de réessayer plus tard."
            ));
    }, [slug]);

    const titre = actualite?.titre ?? "Actualité";

    return (
        <section className="flex min-h-screen flex-col">
            <TitreProps titre={titre} />
            <BannerHead />
            <Filarial titrePage={titre} parent={{ nom: "Actualités MMI", url: "/MMI/actus" }} />

            <div className="relative flex-1">
                <MotifsCotes />

                <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
                    {erreur && <p className="text-red-700">{erreur}</p>}
                    {!erreur && !actualite && <Loading />}
                    {actualite && <ContenuActualite actualite={actualite} />}

                    <Link to="/MMI/actus" className="mt-12 inline-flex items-center gap-2 font-semibold text-mmi-bleu hover:underline">
                        <HiArrowLeft aria-hidden="true" />
                        Toutes les actualités
                    </Link>
                </div>
            </div>
        </section>
    );
}