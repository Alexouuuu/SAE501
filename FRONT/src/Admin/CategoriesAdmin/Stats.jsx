import { useCallback, useEffect, useState } from "react";
import { statsApi, sondageApi } from "../../services/api";
import Spinner from "../../composants/animations/Spinner";
import Alerte from "./composantsAdmin/Alerte";
import {
    GraphiqueAnneau,
    GraphiqueBarres,
    GraphiqueLignes,
} from "./composantsAdmin/GraphiquesStats";
import ResultatsSondage from "./composantsAdmin/ResultatsSondage";

export default function Stats() {
    const [stats, setStats] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [erreur, setErreur] = useState("");
    const [chargement, setChargement] = useState(true);

    const chargerStats = useCallback(async () => {
        setErreur("");
        try {
            const [donnees, listeQuestions] = await Promise.all([
                statsApi.admin(),
                sondageApi.questions(),
            ]);
            setStats(donnees);
            setQuestions(listeQuestions);
        } catch (e) {
            setErreur(e.message);
        } finally {
            setChargement(false);
        }
    }, []);

    useEffect(() => {
        let ignore = false;
        Promise.all([statsApi.admin(), sondageApi.questions()])
            .then(([donnees, listeQuestions]) => {
                if (!ignore) {
                    setStats(donnees);
                    setQuestions(listeQuestions);
                }
            })
            .catch((e) => {
                if (!ignore) setErreur(e.message);
            })
            .finally(() => {
                if (!ignore) setChargement(false);
            });

        const intervalle = window.setInterval(chargerStats, 10000);
        const actualiserAuRetour = () => {
            if (document.visibilityState === "visible") chargerStats();
        };
        window.addEventListener("focus", actualiserAuRetour);
        document.addEventListener("visibilitychange", actualiserAuRetour);
        return () => {
            ignore = true;
            window.clearInterval(intervalle);
            window.removeEventListener("focus", actualiserAuRetour);
            document.removeEventListener("visibilitychange", actualiserAuRetour);
        };
    }, [chargerStats]);

    if (chargement) {
        return <Spinner label="Chargement des statistiques…" />;
    }

    const genre = stats?.profil?.genre ?? [];
    const age = stats?.profil?.age ?? [];
    const ville = stats?.profil?.ville ?? [];
    const resultatsSondage = stats?.sondage ?? [];
    // Les années sont triées pour que la courbe avance dans le temps.
    const inscriptionsJpo = [...(stats?.inscriptionsJpo ?? [])]
        .sort((a, b) => Number(a.label) - Number(b.label));

    return (
        <section className="flex w-full flex-col gap-10">
            <Alerte type="erreur">{erreur}</Alerte>

            <div>
                <h2 className="text-2xl font-bold text-gray-900">
                    Profil des personnes inscrites
                </h2>
                <p className="mt-1 text-gray-600">
                    Données calculées à partir des informations renseignées à l'inscription.
                </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                <GraphiqueAnneau
                    titre="Genre"
                    description="Répartition des personnes inscrites."
                    labels={genre.map((element) => element.label)}
                    valeurs={genre.map((element) => element.total)}
                />
                <GraphiqueBarres
                    titre="Âge"
                    description="Tranches d’âge à la date de la JPO."
                    labels={age.map((element) => element.label)}
                    valeurs={age.map((element) => element.total)}
                    couleur="#6f68c8"
                />
                <div className="lg:col-span-2">
                    <GraphiqueBarres
                        titre="Ville"
                        description="Villes déclarées dans les adresses des inscrits."
                        labels={ville.map((element) => element.label)}
                        valeurs={ville.map((element) => element.total)}
                        couleur="#948fcf"
                        horizontal
                    />
                </div>
            </div>

            <div>
                <h2 className="text-2xl font-bold text-gray-900">
                    Inscriptions aux JPO par année
                </h2>
                <p className="mt-1 text-gray-600">
                    Nombre d'Sinscriptions non annulées pour chaque édition.
                </p>
            </div>

            <GraphiqueLignes
                titre="Évolution des inscriptions JPO"
                description="Une valeur par année de JPO."
                labels={inscriptionsJpo.map((element) => element.label)}
                valeurs={inscriptionsJpo.map((element) => element.total)}
            />

            <div>
                <h2 className="text-2xl font-bold text-gray-900">
                    Résultats du sondage
                </h2>
                <p className="mt-1 text-gray-600">
                    Répartition des réponses pour toutes les JPO.
                </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
                {questions.map((question) => {
                    const labels = question.choix;
                    const valeurs = labels.map((_, index) => {
                        const reponse = String.fromCharCode(65 + index);
                        return resultatsSondage.find(
                            (resultat) =>
                                resultat.question === question.question
                                && resultat.reponse === reponse
                        )?.total ?? 0;
                    });

                    return (
                        <GraphiqueBarres
                            key={question.question}
                            titre={question.question}
                            description="Nombre de réponses par choix."
                            labels={labels}
                            valeurs={valeurs}
                        />
                    );
                })}
            </div>

            <div>
                <h2 className="text-2xl font-bold text-gray-900">
                    Détail du sondage
                </h2>
                <p className="mt-1 text-gray-600">
                    Pourcentages et filtre par JPO.
                </p>
                <ResultatsSondage />
            </div>
        </section>
    );
}