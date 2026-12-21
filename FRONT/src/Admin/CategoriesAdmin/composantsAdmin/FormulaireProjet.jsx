import { useState } from "react";
import { FaTimes } from "react-icons/fa";
import { BOUTON_ICONE, COULEURS_BOUTON } from "./boutonsTableau";
import { LIBELLES_TYPE, typesDuProjet } from "../../../services/projets";

const TYPES_PROJET = Object.keys(LIBELLES_TYPE);
const champClassName = "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5";

const valeursInitiales = (projet) => ({
    titre: projet?.titre ?? "",
    types: projet ? typesDuProjet(projet) : [],
    datePublication: projet?.datePublication?.slice(0, 10) ?? "",
    contenu: projet?.contenu ?? "",
    lienExterne: projet?.lienExterne ?? "",
});

// Champ avec son label
function Champ({ label, className = "", children }) {
    return (
        <label className={`block text-sm font-medium text-slate-700 ${className}`}>
            {label}
            {children}
        </label>
    );
}

// Formulaire d'ajout ou de modification d'un projet
export default function FormulaireProjet({ projet, envoi, onEnregistrer, onFermer }) {
    const [valeurs, setValeurs] = useState(() => valeursInitiales(projet));
    const [photo, setPhoto] = useState(null);
    const [erreurTypes, setErreurTypes] = useState(false);

    // Props communes aux champs texte
    const lier = (name) => ({
        name,
        value: valeurs[name],
        onChange: (event) => setValeurs((actuel) => ({ ...actuel, [name]: event.target.value })),
        className: champClassName,
    });

    // Coche / décoche une catégorie
    function basculerType(type, coche) {
        setErreurTypes(false);
        setValeurs((actuel) => ({
            ...actuel,
            types: coche ? [...actuel.types, type] : actuel.types.filter((valeur) => valeur !== type),
        }));
    }

    function soumettre(event) {
        event.preventDefault();
        if (valeurs.types.length === 0) {
            setErreurTypes(true);
            return;
        }

        onEnregistrer({
            titre: valeurs.titre.trim(),
            types: valeurs.types,
            datePublication: valeurs.datePublication || null,
            contenu: valeurs.contenu.trim() || null,
            lienExterne: valeurs.lienExterne.trim() || null,
            photo,
        });
    }

    return (
        <form onSubmit={soumettre} className="mt-6 space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg font-semibold text-slate-900">
                    {projet ? "Modifier un projet" : "Ajouter un projet"}
                </h3>
                <button
                    type="button"
                    onClick={onFermer}
                    title="Fermer"
                    aria-label="Fermer le formulaire"
                    className={`${BOUTON_ICONE} ${COULEURS_BOUTON.rouge}`}
                >
                    <FaTimes aria-hidden="true" className="h-4 w-4" />
                </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <Champ label="Nom du projet">
                    <input {...lier("titre")} required maxLength={255} />
                </Champ>

                <fieldset className="sm:col-span-2">
                    <legend className="text-sm font-medium text-slate-700">Catégories (choisissez-en une ou plusieurs)</legend>
                    <div className="mt-2 flex flex-wrap gap-3">
                        {TYPES_PROJET.map((type) => (
                            <label key={type} className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={valeurs.types.includes(type)}
                                    onChange={(event) => basculerType(type, event.target.checked)}
                                    className="accent-[#212684]"
                                />
                                {LIBELLES_TYPE[type]}
                            </label>
                        ))}
                    </div>
                    {erreurTypes && (
                        <p className="mt-2 text-sm text-red-700" role="alert">Sélectionnez au moins une catégorie.</p>
                    )}
                </fieldset>

                <Champ label="Date de publication">
                    <input {...lier("datePublication")} type="date" />
                </Champ>

                <Champ label="Lien du projet">
                    <input {...lier("lienExterne")} type="url" maxLength={255} placeholder="https://…" />
                </Champ>

                <Champ label="Élèves et description" className="sm:col-span-2">
                    <textarea {...lier("contenu")} rows={3} />
                </Champ>

                <Champ label="Importer une photo" className="sm:col-span-2">
                    <input
                        name="photo"
                        type="file"
                        accept="image/jpeg,image/png,image/gif,image/webp"
                        onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
                        className={`${champClassName} file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2`}
                    />
                    <span className="mt-1 block text-xs font-normal text-slate-500">
                        JPEG, PNG, GIF ou WebP, jusqu’à 10 Mo.
                        {projet?.cheminImage && ` Image actuelle : ${projet.cheminImage.replace("upload:", "")}`}
                    </span>
                </Champ>
            </div>

            {/* Alignés à droite, bouton principal en dernier */}
            <div className="flex flex-wrap justify-end gap-3">
                <button
                    type="button"
                    onClick={onFermer}
                    className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2.5 font-medium text-slate-700 hover:bg-white"
                >
                    Annuler
                </button>
                <button
                    type="submit"
                    disabled={envoi}
                    className="cursor-pointer rounded-lg bg-[#212684] px-4 py-2.5 font-semibold text-white hover:bg-[#191d65] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {envoi ? "Enregistrement…" : projet ? "Enregistrer les modifications" : "Créer le projet"}
                </button>
            </div>
        </form>
    );
}
