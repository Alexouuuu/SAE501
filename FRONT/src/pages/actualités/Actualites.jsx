// témi kergastel
import { useEffect, useState } from "react";
import { HiArrowDownLeft } from "react-icons/hi2";
import { actualitesApi } from "../../services/api";

import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import BannerHead from "../../composants/miseEnPage/bannerHead";
import MotifsCotes from "../../composants/miseEnPage/motifsCotes";
import Loading from "../../composants/animations/loading";
import CarteActualite from "./ActualitesComps/CarteActualite";
import FiltresActualites from "./ActualitesComps/FiltresActualites";

// Page des actualités publiées
export default function Actualites() {
    const [actualites, setActualites] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState(false);
    const [filtres, setFiltres] = useState({ recherche: "", annee: "", ordre: "desc" });

    useEffect(() => {
        actualitesApi.listerPubliees()
            .then(setActualites)
            .catch(() => setErreur(true))
            .finally(() => setChargement(false));
    }, []);

    const annees = [...new Set(actualites.map((actu) => new Date(actu.datePublication).getFullYear()))];

    const resultats = actualites.filter((actu) =>
        actu.titre.toLowerCase().includes(filtres.recherche.trim().toLowerCase())
        && (!filtres.annee || new Date(actu.datePublication).getFullYear() === Number(filtres.annee))
    );
    if (filtres.ordre === "asc") resultats.reverse();

    return (
        <section className="flex min-h-screen flex-col">
            <TitreProps titre="Actualités MMI" />
            <BannerHead />
            <Filarial titrePage="Actualités MMI" />

            <div className="relative flex-1">
                <MotifsCotes />

                <div className="mx-auto mt-5 max-w-7xl px-5 pt-8 pb-16 sm:px-8 lg:px-12">
                    <div className="mb-15 flex items-center justify-between gap-6 pb-6">
                        <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-mmi-bleu sm:text-4xl lg:text-5xl">
                            Les actualités
                        </h1>
                        <HiArrowDownLeft aria-hidden="true" className="shrink-0 text-3xl text-mmi-bleu sm:text-6xl lg:text-5xl" />
                    </div>

                    {chargement && <Loading />}
                    {erreur && <p className="text-red-700">Impossible de charger les actualités. Merci de réessayer plus tard.</p>}

                    {!chargement && !erreur && (
                        <>
                            <FiltresActualites filtres={filtres} onChange={setFiltres} annees={annees} />
                            {resultats.length === 0 && <p className="py-8 text-center text-gray-600">Aucune actualité trouvée.</p>}
                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {resultats.map((actualite) => (
                                    <CarteActualite key={actualite.idActualite} actualite={actualite} />
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}