// Ethan

import { useEffect, useState } from "react";
import { useConfirmation } from "../../composants/modal/useConfirmation";
import { FaPlus } from "react-icons/fa";
import { imagesApi, projetsApi } from "../../services/api";
import { chargerImageProjet, LIBELLES_TYPE, typesDuProjet } from "../../services/projets";
import SelectFiltre from "../../composants/listes/SelectFiltre";
import Pagination from "../../composants/listes/pagination";
import Spinner from "../../composants/animations/Spinner";
import Alerte from "./composantsAdmin/Alerte";
import FormulaireProjet from "./composantsAdmin/FormulaireProjet";
import TableauProjets from "./composantsAdmin/TableauProjets";

const RETOUR_VIDE = { erreur: "", message: "" };
const PROJETS_PAR_PAGE = 10;

// Ajoute à un projet du back le chemin de son image
const avecImage = async (projet) => ({ ...projet, ...(await chargerImageProjet(projet)) });

export default function ProjetsAdmin() {
    const confirmer = useConfirmation(); // modal de confirmation du site (au lieu du confirm() du navigateur)
    const [projets, setProjets] = useState([]);
    const [filtreType, setFiltreType] = useState("");

    const [edition, setEdition] = useState(null);
    const [chargement, setChargement] = useState(true);
    const [occupe, setOccupe] = useState(false);
    const [retour, setRetour] = useState(RETOUR_VIDE);
    const [page, setPage] = useState(1);

    // Tous les projets, avec le chemin de leur image
    useEffect(() => {
        let ignore = false;
        projetsApi.listerTous()
            .then((liste) => Promise.all(liste.map(avecImage)))
            .then((liste) => {
                if (!ignore) setProjets(liste);
            })
            .catch((e) => {
                if (!ignore) setRetour({ erreur: e.message, message: "" });
            })
            .finally(() => {
                if (!ignore) setChargement(false);
            });

        return () => {
            ignore = true;
        };
    }, []);

    // Lance une action sur l'API et affiche son résultat
    async function executer(action, messageSucces) {
        setOccupe(true);
        setRetour(RETOUR_VIDE);
        try {
            await action();
            setRetour({ erreur: "", message: messageSucces });
            return true;
        } catch (e) {
            setRetour({ erreur: e.message, message: "" });
            return false;
        } finally {
            setOccupe(false);
        }
    }

    function mettreAJour(projetAJour) {
        setProjets((liste) => liste.map((projet) =>
            projet.idProjet === projetAJour.idProjet ? { ...projet, ...projetAJour } : projet
        ));
    }

    function ouvrirFormulaire(projet = null) {
        setEdition({ projet });
        setRetour(RETOUR_VIDE);
    }

    async function enregistrer({ photo, ...donnees }) {
        const projet = edition.projet;
        const reussi = await executer(async () => {
            // Nouvelle photo envoyée d'abord pour avoir son id ; elle remplace l'ancienne
            // (supprimée par le back si elle ne sert plus ailleurs)
            const idNouvelle = photo ? (await imagesApi.importer(photo)).idIMG : null;
            const idsIMG = idNouvelle ? [idNouvelle] : projet?.idsIMG ?? [];

            let enregistre;
            try {
                enregistre = await avecImage(projet
                    ? await projetsApi.modifier(projet.idProjet, { ...donnees, idsIMG })
                    : await projetsApi.creer({ ...donnees, idsIMG }));
            } catch (e) {
                // Échec : on supprime la photo déjà envoyée pour ne pas laisser d'image inutilisée
                if (idNouvelle) await imagesApi.supprimer(idNouvelle).catch(() => {});
                throw e;
            }

            if (projet) {
                mettreAJour(enregistre);
            } else {
                // Nouveau projet ajouté à la fin : on affiche la dernière page
                setProjets((liste) => [...liste, enregistre]);
                setPage(Math.ceil((projets.length + 1) / PROJETS_PAR_PAGE));
            }
        }, projet ? "Le projet a été modifié." : "Le projet a été ajouté en brouillon.");

        if (reussi) setEdition(null);
    }

    function changerStatut(projet) {
        const publie = projet.statutProjet === "PUBLIE";
        return executer(async () => {
            const action = publie ? projetsApi.archiver : projetsApi.publier;
            mettreAJour(await action(projet.idProjet));
        }, publie ? "Le projet a été archivé." : "Le projet est maintenant publié.");
    }

    async function supprimer(projet) {
        const ok = await confirmer({
            titre: "Supprimer le projet",
            message: `Supprimer le projet « ${projet.titre} » ?`,
            libelleConfirmer: "Supprimer",
        });
        if (!ok) return;
        return executer(async () => {
            await projetsApi.supprimer(projet.idProjet);
            setProjets((liste) => liste.filter((element) => element.idProjet !== projet.idProjet));
            if (edition?.projet?.idProjet === projet.idProjet) setEdition(null);
        }, "Le projet a été supprimé.");
    }

    // Filtre par catégorie et pagination
    const projetsFiltres = filtreType
        ? projets.filter((projet) => typesDuProjet(projet).includes(filtreType))
        : projets;
    const totalPages = Math.ceil(projetsFiltres.length / PROJETS_PAR_PAGE);

    const pageCourante = Math.min(page, Math.max(totalPages, 1));
    const projetsPage = projetsFiltres.slice((pageCourante - 1) * PROJETS_PAR_PAGE, pageCourante * PROJETS_PAR_PAGE);
    const pluriel = projets.length > 1 ? "s" : "";

    return (
        <section className="max-w-full">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Gestion des projets</h2>
                    <p className="mt-1 text-gray-600">Ajoutez, modifiez, publiez ou supprimez les projets étudiants.</p>
                </div>

                <button
                    type="button"
                    onClick={() => ouvrirFormulaire()}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#212684] px-4 py-2.5 font-semibold text-white transition hover:bg-[#191d65]"
                >
                    <FaPlus aria-hidden="true" />
                    Ajouter un projet
                </button>
            </div>

            <Alerte type="erreur">{retour.erreur}</Alerte>
            <Alerte type="succes">{retour.message}</Alerte>

            {edition && (
                <FormulaireProjet
                    key={edition.projet?.idProjet ?? "nouveau"}
                    projet={edition.projet}
                    envoi={occupe}
                    onEnregistrer={enregistrer}
                    onFermer={() => setEdition(null)}
                />
            )}

            <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                <p className="text-sm text-slate-600">
                    {projets.length} projet{pluriel} géré{pluriel}
                </p>
                <SelectFiltre
                    label="Filtrer par catégorie"
                    value={filtreType}
                    onChange={(type) => {
                        setFiltreType(type);
                        setPage(1);
                    }}
                    largeur="min-w-56"
                >
                    <option value="">Toutes les catégories</option>
                    {Object.entries(LIBELLES_TYPE).map(([type, libelle]) => (
                        <option key={type} value={type}>{libelle}</option>
                    ))}
                </SelectFiltre>
            </div>

            {chargement ? (
                <Spinner label="Chargement des projets…" />
            ) : retour.erreur && projets.length === 0 ? null : projetsFiltres.length === 0 ? (
                <p className="mt-5 text-slate-600">Aucun projet dans cette catégorie.</p>
            ) : (
                <TableauProjets
                    projets={projetsPage}
                    occupe={occupe}
                    onModifier={ouvrirFormulaire}
                    onChangerStatut={changerStatut}
                    onSupprimer={supprimer}
                />
            )}

            <Pagination page={pageCourante} totalPages={totalPages} onChange={setPage} className="mt-6" />
        </section>
    );
}
