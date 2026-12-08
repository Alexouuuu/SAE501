import { useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/useAuth";
import Champ, { Facultatif, fieldClassName } from "./Champ";
import CaseACocher from "./CaseACocher";
import IndicateurEtapes from "./IndicateurEtapes";
import MessageInfo from "./MessageInfo";
import useValidation from "./useValidation";

const ETAPES = ["Identifiants", "Informations", "Validation"];

const boutonPrincipalClassName =
    "flex-1 cursor-pointer rounded-md bg-[#212684] px-5 py-3 font-semibold text-white transition hover:bg-[#3c3792] focus:outline-none focus:ring-2 focus:ring-[#212684] focus:ring-offset-2";
const boutonSecondaireClassName =
    "flex-1 cursor-pointer rounded-md border border-[#212684] bg-white px-5 py-3 font-semibold text-[#212684] transition hover:bg-[#212684]/5 focus:outline-none focus:ring-2 focus:ring-[#212684] focus:ring-offset-2";

function verifierConfirmation(nom, formulaire) {
    if (
        nom === "passwordConfirmation" &&
        formulaire.elements.passwordConfirmation.value !== formulaire.elements.password.value
    ) {
        return "Les mots de passe ne correspondent pas.";
    }
    return "";
}

// Une étape = un fieldset
// pour que les valeurs saisies soient conservées quand on navigue entre elles.
function Etape({ numero, etapeActive, titre, children }) {
    return (
        <fieldset data-etape={numero} hidden={numero !== etapeActive} className="space-y-5">
            <legend tabIndex={-1} className="focus:outline-none">
                <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-gray-600">
                    Étape {numero + 1} sur {ETAPES.length}
                </span>
                <span className="mt-1 block text-base font-semibold text-gray-900">{titre}</span>
            </legend>
            {children}
        </fieldset>
    );
}

export default function Inscription() {
    const [message, setMessage] = useState("");
    const [etape, setEtape] = useState(0);
    const { erreurs, surSortie, surSaisie, validerTout } = useValidation(verifierConfirmation);
    const genreId = useId();
    const formulaireRef = useRef(null);
    const { register } = useAuth();
    const navigate = useNavigate();
    // Le focus n'est déplacé qu'après une action de l'utilisateur
    const focusEtapeRef = useRef(false);
    const derniereEtape = etape === ETAPES.length - 1;

    // Place le focus sur le titre de la nouvelle étape
    useEffect(() => {
        if (!focusEtapeRef.current) return;
        focusEtapeRef.current = false;
        formulaireRef.current?.querySelector(`[data-etape="${etape}"] legend`)?.focus();
    }, [etape]);

    function allerA(index) {
        setMessage("");
        focusEtapeRef.current = true;
        setEtape(index);
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setMessage("");
        const formulaire = event.currentTarget;
        const etapeCourante = formulaire.querySelector(`[data-etape="${etape}"]`);

        // On ne valide que les champs de l'étape affichée
        if (!validerTout(formulaire, etapeCourante)) return;

        if (!derniereEtape) {
            allerA(etape + 1);
            return;
        }

        // Dernière étape : on récupère tous les champs (les noms correspondent à InscriptionRequest du back)
        const champs = Object.fromEntries(new FormData(formulaire));
        try {
            await register({
                nom: champs.nom,
                prenom: champs.prenom,
                email: champs.email,
                password: champs.password,
                genre: champs.genre,                  // "femme", "non-precise"... converti par le back
                dateNaissance: champs.dateNaissance,  // "2005-03-14"
                adresse: champs.adresse,
                complementAdresse: champs.complementAdresse,
                codePostal: champs.codePostal,
                ville: champs.ville,
                interesseFormation: champs.interesseFormation === "on", // case cochée = "on"
            });
            navigate("/mon-espace");
        } catch (erreur) {
            setMessage(erreur.message); // ex. "L'adresse email est déjà utilisée."
        }
    }

    return (
        <div className="pt-7">
            <h2 className="text-2xl font-bold text-gray-900">Créer un compte</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">
                Tous les champs sont obligatoires, sauf mention « facultatif ».
            </p>

            <div className="mt-7">
                <IndicateurEtapes etapes={ETAPES} etapeActive={etape} onAllerA={allerA} />
            </div>

            <form
                ref={formulaireRef}
                className="mt-8 space-y-8"
                noValidate
                onSubmit={handleSubmit}
                onBlur={surSortie}
                onChange={surSaisie}
            >
                <Etape numero={0} etapeActive={etape} titre="Vos identifiants">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <Champ label="Prénom" name="prenom" autoComplete="given-name" erreur={erreurs.prenom} />
                        <Champ label="Nom" name="nom" autoComplete="family-name" erreur={erreurs.nom} />
                    </div>
                    <Champ
                        label="Adresse e-mail"
                        name="email"
                        type="email"
                        autoComplete="email"
                        erreur={erreurs.email}
                    />
                    <Champ
                        label="Mot de passe"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                        aide="8 caractères minimum."
                        erreur={erreurs.password}
                    />
                    <Champ
                        label="Confirmer le mot de passe"
                        name="passwordConfirmation"
                        type="password"
                        autoComplete="new-password"
                        erreur={erreurs.passwordConfirmation}
                    />
                </Etape>

                <Etape numero={1} etapeActive={etape} titre="Vos informations">
                    <div className="grid items-start gap-5 sm:grid-cols-2">
                        <Champ
                            label="Date de naissance"
                            name="dateNaissance"
                            type="date"
                            autoComplete="bday"
                            aide="Sert uniquement à des statistiques d'âge anonymes."
                            erreur={erreurs.dateNaissance}
                        />
                        <div>
                            <label htmlFor={genreId} className="block text-sm font-medium text-gray-800">
                                Genre
                                <Facultatif />
                            </label>
                            <select id={genreId} className={fieldClassName} name="genre" defaultValue="">
                                <option value="" disabled>
                                    Choisir une option
                                </option>
                                <option value="femme">Femme</option>
                                <option value="homme">Homme</option>
                                <option value="autre">Autre</option>
                                <option value="non-precise">Je préfère ne pas répondre</option>
                            </select>
                        </div>
                    </div>
                    <Champ
                        label="Adresse (numéro et voie)"
                        name="adresse"
                        autoComplete="address-line1"
                        erreur={erreurs.adresse}
                    />
                    <Champ
                        label="Complément d’adresse"
                        name="complementAdresse"
                        autoComplete="address-line2"
                        required={false}
                    />
                    <div className="grid gap-5 sm:grid-cols-2">
                        <Champ
                            label="Code postal"
                            name="codePostal"
                            autoComplete="postal-code"
                            inputMode="numeric"
                            pattern="[0-9]{5}"
                            data-message-format="Saisissez un code postal à 5 chiffres."
                            erreur={erreurs.codePostal}
                        />
                        <Champ label="Ville" name="ville" autoComplete="address-level2" erreur={erreurs.ville} />
                    </div>
                </Etape>

                <Etape numero={2} etapeActive={etape} titre="Validation de votre inscription">
                    <CaseACocher name="interesseFormation">
                        Je souhaite être comptabilisé parmi les personnes intéressées par la formation.
                        <Facultatif />
                    </CaseACocher>

                    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                        <CaseACocher name="accepteDonnees" required erreur={erreurs.accepteDonnees}>
                            Les informations recueillies dans ce formulaire sont traitées par l’Université Gustave Eiffel afin de gérer votre compte et de vous donner accès aux services proposés sur le site.
                            En cochant cette case, j’accepte que mes données personnelles soient
                            collectées et stockées conformément aux{" "}
                            <Link
                                to="/mentions-legales"
                                className="font-semibold text-[#212684] underline underline-offset-4 hover:decoration-[#92c56e] hover:decoration-2"
                            >
                                mentions légales
                            </Link>.
                        </CaseACocher>
                    </div>
                </Etape>

                <div className="flex gap-3">
                    {etape > 0 && (
                        <button type="button" onClick={() => allerA(etape - 1)} className={boutonSecondaireClassName}>
                            Précédent
                        </button>
                    )}
                    <button type="submit" className={boutonPrincipalClassName}>
                        {derniereEtape ? "Créer mon compte" : "Suivant"}
                    </button>
                </div>
            </form>

            {message && <MessageInfo>{message}</MessageInfo>}
        </div>
    );
}
