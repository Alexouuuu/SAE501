// composant pour les lignes du tableau dans admin

import { useState } from "react";
import { FaCheck, FaEdit, FaTimes, FaTrash } from "react-icons/fa";
import { utilisateursApi } from "../../../services/api";

const GENRES = {
    FEMME: "Femme",
    HOMME: "Homme",
    AUTRE: "Autre",
    NON_PRECISE: "Non précisé",
};
const ROLES = { VISITEUR: "Utilisateur", ADMIN: "Administrateur" };

// tableau
const celluleClassName = "whitespace-nowrap px-4 py-3";

const celluleActionClassName = "sticky right-0 border-l border-slate-200 px-4 py-3";
const champClassName =
    "block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-800 outline-none transition-colors enabled:hover:border-mmi-bleu focus:border-mmi-bleu focus:ring-1 focus:ring-mmi-bleu disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

// Boutons d'action carrés
const boutonClassName =
    "inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40";
const COULEURS = {
    bleu: "border-mmi-bleu/20 bg-mmi-bleu/5 text-mmi-bleu enabled:hover:border-mmi-bleu enabled:hover:bg-mmi-bleu enabled:hover:text-white focus-visible:outline-mmi-bleu",
    vert: "border-mmi-vert/30 bg-mmi-vert/10 text-mmi-vert enabled:hover:border-mmi-vert enabled:hover:bg-mmi-vert enabled:hover:text-white focus-visible:outline-mmi-vert",
    rouge: "border-red-200 bg-red-50 text-red-700 enabled:hover:border-red-700 enabled:hover:bg-red-700 enabled:hover:text-white focus-visible:outline-red-700",
};

function BoutonAction({ Icone, couleur, libelle, titre = libelle, ...props }) {
    return (
        <button type="button" title={titre} aria-label={libelle} className={`${boutonClassName} ${COULEURS[couleur]}`} {...props}>
            <Icone aria-hidden="true" className="h-4 w-4" />
        </button>
    );
}

// Une ligne du tableau des comptes
export default function LigneUtilisateur({ personne, estMoi, suppressionBloquee, onSupprimer, onModifie }) {
    const [enEdition, setEnEdition] = useState(false);
    const [modifie, setModifie] = useState(false); // au moins un champ a été touché
    const [envoi, setEnvoi] = useState(false);
    const [erreur, setErreur] = useState("");

    const nomComplet = `${personne.prenom} ${personne.nom}`;

    function basculerEdition(ouvert) {
        setEnEdition(ouvert);
        setModifie(false);
        setErreur("");
    }

    async function enregistrer(event) {
        event.preventDefault();
        const champs = Object.fromEntries(new FormData(event.currentTarget));
        const texte = (nom) => champs[nom].trim() || null;

        setEnvoi(true);
        setErreur("");
        try {
            const misAJour = await utilisateursApi.modifierParAdmin(personne.idUtilisateur, {
                nom: texte("nom"),
                prenom: texte("prenom"),
                dateNaissance: champs.dateNaissance || null,
                email: champs.email.trim().toLowerCase(),
                genre: champs.genre || null,
                adresse: texte("adresse"),
                complementAdresse: texte("complementAdresse"),
                codePostal: texte("codePostal"),
                ville: texte("ville"),
                role: champs.role ?? personne.role, // champ désactivé sur son propre compte, donc absent
            });
            onModifie(misAJour);
            basculerEdition(false);
        } catch (e) {
            setErreur(e.message);
        } finally {
            setEnvoi(false);
        }
    }

    if (!enEdition) {
        const adresse = [personne.adresse, personne.complementAdresse, personne.codePostal].filter(Boolean).join(", ");
        return (
            <tr className="align-middle text-slate-700">
                <td className={`${celluleClassName} font-medium text-slate-900`}>{personne.nom}</td>
                <td className={celluleClassName}>{personne.prenom || "..."} </td>
                <td className={celluleClassName}>{personne.dateNaissance || "..."}</td>
                <td className="px-4 py-3">{personne.email || "..."}</td>
                <td className={celluleClassName}>{GENRES[personne.genre] ?? "..."}</td>
                <td className="min-w-52 px-4 py-3">{adresse || "..."}</td>
                <td className={celluleClassName}>{personne.ville || "..."}</td>
                <td className={celluleClassName}>{ROLES[personne.role]}</td>
                <td className={`${celluleActionClassName} bg-white`}>
                    <div className="flex items-center gap-2">
                        <BoutonAction
                            Icone={FaEdit}
                            couleur="bleu"
                            libelle={`Modifier le compte de ${nomComplet}`}
                            titre="Modifier le compte"
                            onClick={() => basculerEdition(true)}
                        />
                        <BoutonAction
                            Icone={FaTrash}
                            couleur="rouge"
                            libelle={`Supprimer le compte de ${nomComplet}`}
                            titre={estMoi ? "Vous ne pouvez pas supprimer votre propre compte." : "Supprimer le compte"}
                            disabled={estMoi || suppressionBloquee}
                            onClick={() => onSupprimer(personne)}
                        />
                    </div>
                </td>
            </tr>
        );
    }

    const formId = `compte-${personne.idUtilisateur}`;
    const champ = (name, libelle) => ({
        form: formId,
        name,
        defaultValue: personne[name] ?? "",
        "aria-label": libelle,
        placeholder: libelle,
        maxLength: 255,
        disabled: envoi,
        className: champClassName,
    });

    return (
        <>
            <tr className="bg-[#f5f5fa] align-top text-slate-700" onChange={() => setModifie(true)}>
                <td className="min-w-40 px-2 py-3"><input {...champ("nom", "Nom")} required autoFocus /></td>
                <td className="min-w-40 px-2 py-3"><input {...champ("prenom", "Prénom")} required /></td>
                <td className="min-w-40 px-2 py-3">
                    <input {...champ("dateNaissance", "Date de naissance")} type="date" max={new Date().toISOString().slice(0, 10)} />
                </td>
                <td className="min-w-60 px-2 py-3"><input {...champ("email", "Mail")} type="email" required /></td>
                <td className="min-w-36 px-2 py-3">
                    <select {...champ("genre", "Genre")}>
                        <option value="">Valeur vide</option>
                        {Object.entries(GENRES).map(([valeur, libelle]) => (
                            <option key={valeur} value={valeur}>{libelle}</option>
                        ))}
                    </select>
                </td>
                <td className="min-w-60 space-y-2 px-2 py-3">
                    <input {...champ("adresse", "Adresse")} />
                    <input {...champ("complementAdresse", "Complément d'adresse")} />
                    <input
                        {...champ("codePostal", "Code postal")}
                        inputMode="numeric"
                        pattern="[0-9]{5}"
                        title="Code postal à 5 chiffres"
                    />
                </td>
                <td className="min-w-40 px-2 py-3"><input {...champ("ville", "Ville")} /></td>
                <td className="min-w-40 px-2 py-3">
                    <select
                        {...champ("role", "Type de compte")}
                        disabled={estMoi || envoi}
                        title={estMoi ? "Vous ne pouvez pas modifier votre propre rôle." : undefined}
                    >
                        {Object.entries(ROLES).map(([valeur, libelle]) => (
                            <option key={valeur} value={valeur}>{libelle}</option>
                        ))}
                    </select>
                </td>
                <td className={`${celluleActionClassName} bg-[#f5f5fa]`}>
                    <form id={formId} onSubmit={enregistrer} className="flex items-center gap-2">
                        <BoutonAction
                            Icone={FaCheck}
                            couleur="vert"
                            type="submit"
                            libelle={`Enregistrer le compte de ${nomComplet}`}
                            titre={modifie ? "Enregistrer" : "Aucune modification à enregistrer"}
                            disabled={!modifie || envoi}
                        />
                        <BoutonAction
                            Icone={FaTimes}
                            couleur="rouge"
                            libelle={`Annuler la modification du compte de ${nomComplet}`}
                            titre="Annuler"
                            disabled={envoi}
                            onClick={() => basculerEdition(false)}
                        />
                    </form>
                </td>
            </tr>
            {erreur && (
                <tr className="bg-red-50">
                    <td colSpan={9} className="px-4 py-3 text-sm text-red-700">
                        <p role="alert" className="sticky left-4 w-fit">{erreur}</p>
                    </td>
                </tr>
            )}
        </>
    );
}
