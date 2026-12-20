import ResultatsSondage from "./composantsAdmin/ResultatsSondage";
// Calcul des répartitions à partir d'une liste de comptes
// il faudra mettre chartjs


export default function Stats() {
    // Affichage des indicateurs et graphiques
    return (
        <section className="max-w-7xl">
            <h2 className="text-2xl font-bold text-gray-900">Statistiques des comptes</h2>
            <p className="mt-1 text-gray-600">Les statistiques</p>
            <h2 className="text-2xl font-bold text-gray-900">ChartJS</h2>
            <p className="mt-1 text-gray-600">Mettre les stats de chartjs</p>
            <h2 className="text-2xl font-bold text-gray-900">Sondage</h2>
            <p className="mt-1 text-gray-600">Résultats du sondage envoyé à la fin de chaque JPO.</p>
            <ResultatsSondage />
        </section>
    );
}