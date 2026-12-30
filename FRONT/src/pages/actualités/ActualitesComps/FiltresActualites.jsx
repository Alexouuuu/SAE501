// témi kergastel
import BarreRecherche from "../../../composants/listes/BarreRecherche";
import SelectFiltre from "../../../composants/listes/SelectFiltre";

// Filtres de la page Actualités (recherche, annee, ordre)
export default function FiltresActualites({ filtres, onChange, annees }) {
    return (
        <div className="mb-6 flex flex-wrap items-end gap-4">
            <BarreRecherche
                label="Rechercher"
                placeholder="Titre de l'actualité"
                value={filtres.recherche}
                onChange={(recherche) => onChange({ ...filtres, recherche })}
            />
            <SelectFiltre label="Année" value={filtres.annee} onChange={(annee) => onChange({ ...filtres, annee })}>
                <option value="">Toutes les années</option>
                {annees.map((annee) => (
                    <option key={annee} value={annee}>{annee}</option>
                ))}
            </SelectFiltre>
            <SelectFiltre label="Trier par date" value={filtres.ordre} onChange={(ordre) => onChange({ ...filtres, ordre })}>
                <option value="desc">Plus récent</option>
                <option value="asc">Plus ancien</option>
            </SelectFiltre>
        </div>
    );
}