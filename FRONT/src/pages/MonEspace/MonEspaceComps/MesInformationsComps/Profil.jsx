import { useId } from "react";
import { useAuth } from "../../../../session/useAuth";
import { utilisateursApi } from "../../../../services/api";
import Champ, { Facultatif, fieldClassName } from "../../../auth/AuthComp/Champ";
import useValidation from "../../../auth/AuthComp/useValidation";
import Carte, { Actions, Alerte, Info } from "./Carte";
import { useEdition, useEnvoi } from "./useEdition";

const GENRES = {
    FEMME: "Femme",
    HOMME: "Homme",
    AUTRE: "Autre",
    NON_PRECISE: "Je préfère ne pas répondre",
};

// "2004-11-07" -> "07/11/2004"
function formaterDate(iso) {
    if (!iso) return "";
    const [annee, mois, jour] = iso.split("-");
    return `${jour}/${mois}/${annee}`;
}

// Refuse une date de naissance dans le futur
function regleProfil(nom, formulaire) {
    if (nom === "dateNaissance") {
        const valeur = formulaire.elements.dateNaissance.value;
        if (valeur && valeur > new Date().toISOString().slice(0, 10)) {
            return "La date de naissance ne peut pas être dans le futur.";
        }
    }
    return "";
}

// Carte « Informations personnelles »
export default function Profil() {
    const { utilisateur, setUtilisateur } = useAuth();
    const { erreurs, surSortie, surSaisie, validerTout, reinitialiser } = useValidation(regleProfil);
    const { envoi, message, lancer, effacer } = useEnvoi();
    const edition = useEdition(() => {
        reinitialiser();
        effacer();
    });

    const genreId = useId();

    function handleSubmit(event) {
        event.preventDefault();
        const formulaire = event.currentTarget;
        if (!validerTout(formulaire)) return;
        const champs = Object.fromEntries(new FormData(formulaire));

        lancer(async () => {
            const misAJour = await utilisateursApi.modifierProfil({
                prenom: champs.prenom.trim(),
                nom: champs.nom.trim(),
                email: champs.email.trim().toLowerCase(),
                genre: champs.genre || null,
                dateNaissance: champs.dateNaissance || null,
            });
            setUtilisateur(misAJour);
            edition.terminer("Vos informations personnelles ont été mises à jour.");
        });
    }

    return (
        <Carte titre="Informations personnelles" edition={edition}>
            {edition.enEdition ? (
                <form className="space-y-5" noValidate onSubmit={handleSubmit} onBlur={surSortie} onChange={surSaisie}>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <Champ
                            label="Prénom"
                            name="prenom"
                            autoComplete="given-name"
                            defaultValue={utilisateur.prenom ?? ""}
                            erreur={erreurs.prenom}
                            autoFocus
                        />
                        <Champ
                            label="Nom"
                            name="nom"
                            autoComplete="family-name"
                            defaultValue={utilisateur.nom ?? ""}
                            erreur={erreurs.nom}
                        />
                    </div>

                    <Champ
                        label="Adresse e-mail"
                        name="email"
                        type="email"
                        autoComplete="email"
                        defaultValue={utilisateur.email ?? ""}
                        aide="Cette adresse vous sert aussi à vous connecter."
                        erreur={erreurs.email}
                    />

                    <div className="grid items-start gap-5 sm:grid-cols-2">
                        <Champ
                            label="Date de naissance"
                            name="dateNaissance"
                            type="date"
                            autoComplete="bday"
                            required={false}
                            defaultValue={utilisateur.dateNaissance ?? ""}
                            erreur={erreurs.dateNaissance}
                        />
                        <div>
                            <label htmlFor={genreId} className="block text-sm font-medium text-gray-800">
                                Genre
                                <Facultatif />
                            </label>
                            <select
                                id={genreId}
                                className={fieldClassName}
                                name="genre"
                                defaultValue={utilisateur.genre ?? ""}
                            >
                                <option value="">Non renseigné</option>
                                {Object.entries(GENRES).map(([valeur, libelle]) => (
                                    <option key={valeur} value={valeur}>
                                        {libelle}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <Actions envoi={envoi} onAnnuler={edition.annuler} />
                    {message && <Alerte type="erreur">{message}</Alerte>}
                </form>
            ) : (
                <dl className="grid gap-5 sm:grid-cols-2">
                    <Info label="Prénom" valeur={utilisateur.prenom} />
                    <Info label="Nom" valeur={utilisateur.nom} />
                    <Info label="Adresse e-mail" valeur={utilisateur.email} />
                    <Info label="Date de naissance" valeur={formaterDate(utilisateur.dateNaissance)} />
                    <Info label="Genre" valeur={GENRES[utilisateur.genre]} />
                </dl>
            )}
        </Carte>
    );
}
