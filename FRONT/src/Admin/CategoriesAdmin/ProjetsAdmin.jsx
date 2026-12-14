import { useEffect, useState } from "react";
import { FaArchive, FaEdit, FaPlus, FaTrash, FaTimes } from "react-icons/fa";
import { imagesApi, projetsApi } from "../../services/api";
import { chargerImageProjet, LIBELLES_TYPE } from "../../services/projets";

const TYPES_PROJET = Object.keys(LIBELLES_TYPE);
const typesDuProjet = (projet) => projet.types?.length ? projet.types : projet.type ? [projet.type] : [];

const formulaireVide = {
    titre: "",
    types: [],
    datePublication: "",
    contenu: "",
    lienExterne: "",
    photo: null,
};

const libelleStatut = {
    BROUILLON: "Brouillon",
    PUBLIE: "Publié",
    ARCHIVE: "Archivé",
};

async function chargerProjetsAdmin() {
    const projets = await projetsApi.listerTous();
    return Promise.all(projets.map(async (projet) => ({
        ...projet,
        ...(await chargerImageProjet(projet)),
    })));
}

export default function ProjetsAdmin() {
    const [projets, setProjets] = useState([]);
    const [filtreType, setFiltreType] = useState("");
    const [projetEdite, setProjetEdite] = useState(null);
    const [formulaire, setFormulaire] = useState(formulaireVide);
    const [formulaireOuvert, setFormulaireOuvert] = useState(false);
    const [chargement, setChargement] = useState(true);
    const [envoi, setEnvoi] = useState(false);
    const [actionEnCours, setActionEnCours] = useState(null);
    const [erreur, setErreur] = useState("");
    const [message, setMessage] = useState("");

    async function actualiserProjets() {
        setProjets(await chargerProjetsAdmin());
    }

    useEffect(() => {
        let ignore = false;
        chargerProjetsAdmin()
            .then((liste) => {
                if (!ignore) setProjets(liste);
            })
            .catch((e) => setErreur(e.message))
            .finally(() => {
                if (!ignore) setChargement(false);
            });

        return () => {
            ignore = true;
        };
    }, []);

    function ouvrirFormulaire(projet = null) {
        setFormulaireOuvert(true);
        setProjetEdite(projet);
        setFormulaire(projet ? {
            titre: projet.titre ?? "",
            types: typesDuProjet(projet),
            datePublication: projet.datePublication?.slice(0, 10) ?? "",
            contenu: projet.contenu ?? "",
            lienExterne: projet.lienExterne ?? "",
            photo: null,
        } : { ...formulaireVide });
        setErreur("");
        setMessage("");
    }

    function fermerFormulaire() {
        setFormulaireOuvert(false);
        setProjetEdite(null);
        setFormulaire(formulaireVide);
    }

    function modifierChamp(event) {
        const { name, value } = event.target;
        const valeur = event.target.type === "file" ? event.target.files?.[0] ?? null : value;
        setFormulaire((actuel) => ({ ...actuel, [name]: valeur }));
    }

    function modifierType(type, coche) {
        setFormulaire((actuel) => ({
            ...actuel,
            types: coche
                ? [...new Set([...actuel.types, type])]
                : actuel.types.filter((valeur) => valeur !== type),
        }));
    }

    async function enregistrer(event) {
        event.preventDefault();
        if (formulaire.types.length === 0) {
            setErreur("Sélectionnez au moins une catégorie.");
            return;
        }
        setEnvoi(true);
        setErreur("");
        setMessage("");

        try {
            let idsIMG = projetEdite?.idsIMG ?? [];
            if (formulaire.photo) {
                const image = await imagesApi.importer(formulaire.photo);
                idsIMG = [image.idIMG];
            }

            const donnees = {
                titre: formulaire.titre.trim(),
                types: formulaire.types,
                datePublication: formulaire.datePublication || null,
                contenu: formulaire.contenu.trim() || null,
                lienExterne: formulaire.lienExterne.trim() || null,
                idsIMG,
            };

            if (projetEdite) {
                await projetsApi.modifier(projetEdite.idProjet, donnees);
                setMessage("Le projet a été modifié.");
            } else {
                await projetsApi.creer(donnees);
                setMessage("Le projet a été ajouté en brouillon.");
            }

            await actualiserProjets();
            setProjetEdite(null);
            setFormulaire(formulaireVide);
            setFormulaireOuvert(false);
        } catch (e) {
            setErreur(e.message);
        } finally {
            setEnvoi(false);
        }
    }

    async function supprimerProjet(projet) {
        if (!window.confirm(`Supprimer le projet « ${projet.titre} » ?`)) {
            return;
        }

        setActionEnCours(projet.idProjet);
        setErreur("");
        setMessage("");
        try {
            await projetsApi.supprimer(projet.idProjet);
            setProjets((liste) => liste.filter((element) => element.idProjet !== projet.idProjet));
            if (projetEdite?.idProjet === projet.idProjet) {
                setProjetEdite(null);
                setFormulaire(formulaireVide);
                setFormulaireOuvert(false);
            }
            setMessage("Le projet a été supprimé.");
        } catch (e) {
            setErreur(e.message);
        } finally {
            setActionEnCours(null);
        }
    }

    async function changerStatut(projet) {
        setActionEnCours(projet.idProjet);
        setErreur("");
        setMessage("");
        try {
            if (projet.statutProjet === "PUBLIE") {
                await projetsApi.archiver(projet.idProjet);
                setMessage("Le projet a été archivé.");
            } else {
                await projetsApi.publier(projet.idProjet);
                setMessage("Le projet est maintenant publié.");
            }
            await actualiserProjets();
        } catch (e) {
            setErreur(e.message);
        } finally {
            setActionEnCours(null);
        }
    }

    const projetsFiltres = projets.filter((projet) => !filtreType || typesDuProjet(projet).includes(filtreType));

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
                    className="inline-flex items-center gap-2 rounded-lg bg-[#212684] px-4 py-2.5 font-semibold text-white transition hover:bg-[#191d65]"
                >
                    <FaPlus aria-hidden="true" />
                    Ajouter un projet
                </button>
            </div>

            {erreur && (
                <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
                    {erreur}
                </p>
            )}
            {message && (
                <p className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800" role="status">
                    {message}
                </p>
            )}

            {formulaireOuvert ? (
                <form onSubmit={enregistrer} className="mt-6 space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
                    <div className="flex items-center justify-between gap-4">
                        <h3 className="text-lg font-semibold text-slate-900">
                            {projetEdite ? "Modifier un projet" : "Ajouter un projet"}
                        </h3>
                        <button
                            type="button"
                            onClick={fermerFormulaire}
                            aria-label="Fermer le formulaire"
                            className="rounded-lg p-2 text-slate-600 hover:bg-slate-200"
                        >
                            <FaTimes aria-hidden="true" />
                        </button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block text-sm font-medium text-slate-700">
                            Nom du projet
                            <input
                                name="titre"
                                value={formulaire.titre}
                                onChange={modifierChamp}
                                required
                                maxLength={255}
                                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5"
                            />
                        </label>
                        <fieldset className="sm:col-span-2">
                            <legend className="text-sm font-medium text-slate-700">Catégories (choisissez-en une ou plusieurs)</legend>
                            <div className="mt-2 flex flex-wrap gap-3">
                                {TYPES_PROJET.map((type) => (
                                    <label key={type} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700">
                                        <input
                                            type="checkbox"
                                            checked={formulaire.types.includes(type)}
                                            onChange={(event) => modifierType(type, event.target.checked)}
                                            className="accent-[#212684]"
                                        />
                                        {LIBELLES_TYPE[type]}
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                        <label className="block text-sm font-medium text-slate-700">
                            Date de publication
                            <input
                                name="datePublication"
                                type="date"
                                value={formulaire.datePublication}
                                onChange={modifierChamp}
                                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5"
                            />
                        </label>
                        <label className="block text-sm font-medium text-slate-700">
                            Lien du projet
                            <input
                                name="lienExterne"
                                type="url"
                                value={formulaire.lienExterne}
                                onChange={modifierChamp}
                                maxLength={255}
                                placeholder="https://…"
                                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5"
                            />
                        </label>
                        <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
                            Élèves et description
                            <textarea
                                name="contenu"
                                value={formulaire.contenu}
                                onChange={modifierChamp}
                                rows={3}
                                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5"
                            />
                        </label>
                        <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
                            Importer une photo
                            <input
                                name="photo"
                                type="file"
                                accept="image/jpeg,image/png,image/gif,image/webp"
                                onChange={modifierChamp}
                                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2"
                            />
                            <span className="mt-1 block text-xs font-normal text-slate-500">
                                JPEG, PNG, GIF ou WebP, jusqu’à 10 Mo.
                                {projetEdite?.cheminImage && ` Image actuelle : ${projetEdite.cheminImage.replace("upload:", "")}`}
                            </span>
                        </label>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="submit"
                            disabled={envoi}
                            className="rounded-lg bg-[#212684] px-4 py-2.5 font-semibold text-white hover:bg-[#191d65] disabled:opacity-60"
                        >
                            {envoi ? "Enregistrement…" : projetEdite ? "Enregistrer les modifications" : "Créer le projet"}
                        </button>
                        <button
                            type="button"
                            onClick={fermerFormulaire}
                            className="rounded-lg border border-slate-300 px-4 py-2.5 font-medium text-slate-700 hover:bg-white"
                        >
                            Annuler
                        </button>
                    </div>
                </form>
            ) : null}

            <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                <p className="text-sm text-slate-600">
                    {projets.length} projet{projets.length > 1 ? "s" : ""} géré{projets.length > 1 ? "s" : ""}
                </p>
                <label className="text-sm font-medium text-slate-700">
                    Filtrer par catégorie
                    <select
                        value={filtreType}
                        onChange={(event) => setFiltreType(event.target.value)}
                        className="ml-2 rounded-lg border border-slate-300 bg-white px-3 py-2"
                    >
                        <option value="">Toutes les catégories</option>
                        {TYPES_PROJET.map((type) => (
                            <option key={type} value={type}>{LIBELLES_TYPE[type]}</option>
                        ))}
                    </select>
                </label>
            </div>

            {chargement ? (
                <p className="mt-5 text-slate-600" role="status">Chargement des projets…</p>
            ) : erreur && projets.length === 0 ? null : (
                projetsFiltres.length === 0 ? (
                    <p className="mt-5 text-slate-600">Aucun projet dans cette catégorie.</p>
                ) : (
                    <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
                        <table className="w-full border-collapse text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                                <tr>
                                    <th className="whitespace-nowrap px-4 py-3">Projet</th>
                                    <th className="whitespace-nowrap px-4 py-3">Catégorie</th>
                                    <th className="whitespace-nowrap px-4 py-3">Date</th>
                                    <th className="whitespace-nowrap px-4 py-3">Statut</th>
                                    <th className="whitespace-nowrap px-4 py-3">Élèves / description</th>
                                    <th className="whitespace-nowrap px-4 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {projetsFiltres.map((projet) => {
                                    const types = typesDuProjet(projet);
                                    return (
                                    <tr key={projet.idProjet} className="align-top text-slate-700">
                                        <td className="min-w-52 px-4 py-3">
                                            <p className="font-semibold text-slate-900">{projet.titre}</p>
                                            {projet.lienExterne && (
                                                <a
                                                    href={projet.lienExterne}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="mt-1 block max-w-64 truncate text-blue-700 underline"
                                                >
                                                    {projet.lienExterne}
                                                </a>
                                            )}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3">
                                            {types.map((type) => LIBELLES_TYPE[type] ?? type).join(", ") || "—"}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3">{projet.datePublication?.slice(0, 10) ?? "—"}</td>
                                        <td className="whitespace-nowrap px-4 py-3">{libelleStatut[projet.statutProjet] ?? projet.statutProjet}</td>
                                        <td className="min-w-56 max-w-sm px-4 py-3">{projet.contenu || "—"}</td>
                                        <td className="min-w-56 px-4 py-3">
                                            <div className="flex flex-wrap gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => ouvrirFormulaire(projet)}
                                                    className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 font-medium text-[#212684] hover:bg-[#212684]/10"
                                                >
                                                    <FaEdit aria-hidden="true" />
                                                    Modifier
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => changerStatut(projet)}
                                                    disabled={actionEnCours !== null}
                                                    className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                                                >
                                                    <FaArchive aria-hidden="true" />
                                                    {projet.statutProjet === "PUBLIE" ? "Archiver" : "Publier"}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => supprimerProjet(projet)}
                                                    disabled={actionEnCours !== null}
                                                    className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                                                >
                                                    <FaTrash aria-hidden="true" />
                                                    Supprimer
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )
            )}
        </section>
    );
}
