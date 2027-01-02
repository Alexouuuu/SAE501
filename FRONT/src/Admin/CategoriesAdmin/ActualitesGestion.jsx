// témi kergastel
import { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import { actualitesApi, imagesApi } from "../../services/api";
import { useConfirmation } from "../../composants/logique/useConfirmation";
import Bouton from "../../composants/boutons/Bouton";
import SelectFiltre from "../../composants/listes/SelectFiltre";
import Spinner from "../../composants/animations/Spinner";
import Alerte from "./composantsAdmin/Alerte";
import FormulaireActualite from "./composantsAdmin/FormulaireActualite";
import TableauActualites from "./composantsAdmin/TableauActualites";

export default function ActualitesGestion() {
    const confirmer = useConfirmation();
    const [actualites, setActualites] = useState([]);
    const [filtreStatut, setFiltreStatut] = useState("");
    const [edition, setEdition] = useState(null);
    const [chargement, setChargement] = useState(true);
    const [occupe, setOccupe] = useState(false);
    const [retour, setRetour] = useState({ type: "succes", texte: "" });

    useEffect(() => {
        actualitesApi.listerToutes()
            .then((liste) => setActualites(liste.reverse()))
            .catch((e) => setRetour({ type: "erreur", texte: e.message }))
            .finally(() => setChargement(false));
    }, []);

    async function executer(action, texte) {
        setOccupe(true);
        try {
            await action();
            setActualites((await actualitesApi.listerToutes()).reverse());
            setRetour({ type: "succes", texte });
        } catch (e) {
            setRetour({ type: "erreur", texte: e.message });
        }
        setOccupe(false);
    }

    function changerStatut({ idActualite, statutActualite }) {
        if (statutActualite === "PUBLIE") {
            executer(() => actualitesApi.archiver(idActualite), "L'actualité est archivée.");
        } else {
            executer(() => actualitesApi.publier(idActualite), "L'actualité est publiée.");
        }
    }

    async function supprimer({ idActualite, titre }) {
        const ok = await confirmer({
            titre: "Supprimer l'actualité",
            message: `Supprimer définitivement « ${titre} » et ses images ? Cette action est irréversible.`,
            libelleConfirmer: "Supprimer",
        });
        if (ok) executer(() => actualitesApi.supprimer(idActualite), "L'actualité est supprimée.");
    }

    function enregistrer({ titre, contenu, images }) {
        const { actu } = edition;
        executer(async () => {
            for (const image of images) {
                image.id ??= (await imagesApi.importer(image.fichier)).idIMG;
            }
            const donnees = { titre, contenu, idsIMG: images.map((image) => image.id) };

            if (actu) {
                await actualitesApi.modifier(actu.idActualite, donnees);
                // Supprime les images retirées (le back refuse si elles servent ailleurs)
                const retirees = actu.idsIMG.filter((id) => !donnees.idsIMG.includes(id));
                retirees.forEach((id) => imagesApi.supprimer(id).catch(() => {}));
            } else {
                await actualitesApi.creer(donnees);
            }
            setEdition(null);
        }, actu ? "Les modifications sont enregistrées." : "L'actualité est ajoutée en brouillon.");
    }

    const resultats = actualites.filter((actu) => !filtreStatut || actu.statutActualite === filtreStatut);

    return (
        <section className="max-w-full">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Gestion des actualités</h2>
                    <p className="mt-1 text-gray-600">Ajoutez, modifiez, publiez ou archivez les actualités. Une actualité archivée n'est plus visible sur le site.</p>
                </div>
                <Bouton variante="principal" Icone={FaPlus} disabled={edition !== null} onClick={() => setEdition({ actu: null })}> 
                    Ajouter une actualité
                </Bouton>
            </div>

            <Alerte type={retour.type}>{retour.texte}</Alerte>

            {edition && (
                <FormulaireActualite
                    key={edition.actu?.idActualite ?? "nouvelle"}
                    actu={edition.actu}
                    occupe={occupe}
                    onEnregistrer={enregistrer}
                    onFermer={() => setEdition(null)}
                />
            )}

            <div className="mt-6">
                <SelectFiltre label="Filtrer par statut" value={filtreStatut} onChange={setFiltreStatut} largeur="w-56">
                    <option value="">Tous les statuts</option>
                    <option value="BROUILLON">Brouillons</option>
                    <option value="PUBLIE">Publiées</option>
                    <option value="ARCHIVE">Archivées</option>
                </SelectFiltre>
            </div>

            {chargement && <Spinner label="Chargement des actualités…" />}
            {!chargement && resultats.length === 0 && <p className="mt-5 text-slate-600">Aucune actualité à afficher.</p>}
            {resultats.length > 0 && (
                <TableauActualites
                    actualites={resultats}
                    occupe={occupe}
                    formulaireOuvert={edition !== null}
                    onModifier={(actu) => setEdition({ actu })}
                    onChangerStatut={changerStatut}
                    onSupprimer={supprimer}
                />
            )}
        </section>
    );
}