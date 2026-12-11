// informations de l'utilisateur avec 4 blocs et chacun un bouton modifier

import { useEffect, useId, useRef, useState } from "react";
import { useAuth } from "../../../session/useAuth";
import { utilisateursApi } from "../../../services/api";
import Champ, { Facultatif, fieldClassName } from "../../auth/AuthComp/Champ";
import useValidation from "../../auth/AuthComp/useValidation";

const GENRES = {
    FEMME: "Femme",
    HOMME: "Homme",
    AUTRE: "Autre",
    NON_PRECISE: "Je préfère ne pas répondre",
};

const boutonPrincipal = "cursor-pointer rounded-md bg-[#212684] px-5 py-2.5 font-semibold text-white transition hover:bg-[#3c3792] focus:outline-none focus:ring-2 focus:ring-[#212684] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";
const boutonSecondaire = "cursor-pointer rounded-md border border-[#212684] bg-white px-5 py-2.5 font-semibold text-[#212684] transition hover:bg-[#212684]/5 focus:outline-none focus:ring-2 focus:ring-[#212684] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

// verifications

function formaterDate(iso) {
    if (!iso) return "";
    const [annee, mois, jour] = iso.split("-");
    return `${jour}/${mois}/${annee}`;
}

function regleProfil(nom, formulaire) {
    if (nom === "dateNaissance") {
        const valeur = formulaire.elements.dateNaissance.value;
        if (valeur && valeur > new Date().toISOString().slice(0, 10)) {
            return "La date de naissance ne peut pas être dans le futur.";
        }
    }
    return "";
}

function reglePassword(nom, formulaire) {
    if (nom === "confirmation" && formulaire.elements.confirmation.value !== formulaire.elements.nouveau.value) {
        return "Les mots de passe ne correspondent pas.";
    }
    return "";
}

// composants

function Alerte({ type, children }) {
    const erreur = type === "erreur";
    return (
        <p
            role={erreur ? "alert" : "status"}
            className={`rounded-md border p-4 text-sm leading-6 ${erreur
                ? "border-red-700/40 bg-red-50 text-red-800"
                : "border-[#92c56e] bg-[#92c56e]/15 text-gray-900"
                }`}
        >
            {children}
        </p>
    );
}

function Info({ label, valeur }) {
    return (
        <div>
            <dt className="text-sm font-medium text-gray-600">{label}</dt>
            <dd className="mt-1 break-words text-gray-900">
                {valeur || <span className="text-gray-500">Non renseigné</span>}
            </dd>
        </div>
    );
}

function Actions({ envoi, onAnnuler }) {
    return (
        <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={envoi} className={boutonPrincipal}>
                {envoi ? "Enregistrement…" : "Enregistrer"}
            </button>
            <button type="button" onClick={onAnnuler} disabled={envoi} className={boutonSecondaire}>
                Annuler
            </button>
        </div>
    );
}

// ouverture/fermeture d'un bloc
function useEdition() {
    const [enEdition, setEnEdition] = useState(false);
    const [retour, setRetour] = useState("");
    const boutonRef = useRef(null);
    const rendreFocus = useRef(false);

    useEffect(() => {
        if (!enEdition && rendreFocus.current) {
            rendreFocus.current = false;
            boutonRef.current?.focus();
        }
    }, [enEdition]);

    return {
        enEdition,
        retour,
        boutonRef,
        ouvrir: () => {
            setRetour("");
            setEnEdition(true);
        },
        annuler: () => {
            rendreFocus.current = true;
            setEnEdition(false);
        },
        terminer: (texte) => {
            rendreFocus.current = true;
            setRetour(texte);
            setEnEdition(false);
        },
    };
}

// envoi formulaire
function useEnvoi() {
    const [envoi, setEnvoi] = useState(false);
    const [message, setMessage] = useState("");

    async function lancer(action) {
        setMessage("");
        setEnvoi(true);
        try {
            await action();
        } catch (erreur) {
            setMessage(erreur.message);
        } finally {
            setEnvoi(false);
        }
    }

    return { envoi, message, lancer };
}

function Bloc({ titre, edition, libelleBouton = "Modifier", desactive = false, children }) {
    const titreId = useId();
    return (
        <section aria-labelledby={titreId} className="rounded-xl border border-slate-200 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 id={titreId} className="text-lg font-semibold text-gray-900">
                    {titre}
                </h3>
                {!edition.enEdition && (
                    <button
                        ref={edition.boutonRef}
                        type="button"
                        onClick={edition.ouvrir}
                        disabled={desactive}
                        className={boutonSecondaire}
                    >
                        {libelleBouton}
                        <span className="sr-only"> : {titre}</span>
                    </button>
                )}
            </div>
            {edition.retour && (
                <div className="mt-4">
                    <Alerte type="succes">{edition.retour}</Alerte>
                </div>
            )}
            <div className="mt-5">{children}</div>
        </section>
    );
}

// bloc infos personnelles

function FormulaireProfil({ utilisateur, onAnnuler, onSucces }) {
    const { erreurs, surSortie, surSaisie, validerTout } = useValidation(regleProfil);
    const { envoi, message, lancer } = useEnvoi();
    const genreId = useId();

    function handleSubmit(event) {
        event.preventDefault();
        const formulaire = event.currentTarget; // à lire avant tout await
        if (!validerTout(formulaire)) return;
        const champs = Object.fromEntries(new FormData(formulaire));

        lancer(async () => {
            const misAJour = await utilisateursApi.modifierProfil({
                prenom: champs.prenom.trim(),
                nom: champs.nom.trim(),
                email: champs.email.trim().toLowerCase(), // comme à l'inscription
                genre: champs.genre || null,
                dateNaissance: champs.dateNaissance || null,
            });
            onSucces(misAJour);
        });
    }

    return (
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
            <Actions envoi={envoi} onAnnuler={onAnnuler} />
            {message && <Alerte type="erreur">{message}</Alerte>}
        </form>
    );
}

function BlocProfil({ utilisateur, onMisAJour }) {
    const edition = useEdition();

    return (
        <Bloc titre="Informations personnelles" edition={edition}>
            {edition.enEdition ? (
                <FormulaireProfil
                    utilisateur={utilisateur}
                    onAnnuler={edition.annuler}
                    onSucces={(misAJour) => {
                        onMisAJour(misAJour); // met à jour l'utilisateur partagé dans tout le site
                        edition.terminer("Vos informations personnelles ont été mises à jour.");
                    }}
                />
            ) : (
                <dl className="grid gap-5 sm:grid-cols-2">
                    <Info label="Prénom" valeur={utilisateur.prenom} />
                    <Info label="Nom" valeur={utilisateur.nom} />
                    <Info label="Adresse e-mail" valeur={utilisateur.email} />
                    <Info label="Date de naissance" valeur={formaterDate(utilisateur.dateNaissance)} />
                    <Info label="Genre" valeur={GENRES[utilisateur.genre]} />
                </dl>
            )}
        </Bloc>
    );
}

// bloc adresse

function FormulaireAdresse({ donnees, onAnnuler, onSucces }) {
    const { erreurs, surSortie, surSaisie, validerTout } = useValidation();
    const { envoi, message, lancer } = useEnvoi();

    function handleSubmit(event) {
        event.preventDefault();
        const formulaire = event.currentTarget;
        if (!validerTout(formulaire)) return;
        const champs = Object.fromEntries(new FormData(formulaire));

        lancer(async () => {
            const misAJour = await utilisateursApi.modifierAdresse({
                adresse: champs.adresse.trim(),
                complementAdresse: champs.complementAdresse.trim() || null,
                codePostal: champs.codePostal.trim(),
                ville: champs.ville.trim(),
            });
            onSucces(misAJour);
        });
    }

    return (
        <form className="space-y-5" noValidate onSubmit={handleSubmit} onBlur={surSortie} onChange={surSaisie}>
            <Champ
                label="Adresse (numéro et voie)"
                name="adresse"
                autoComplete="address-line1"
                defaultValue={donnees?.adresse ?? ""}
                erreur={erreurs.adresse}
                autoFocus
            />
            <Champ
                label="Complément d’adresse"
                name="complementAdresse"
                autoComplete="address-line2"
                required={false}
                defaultValue={donnees?.complementAdresse ?? ""}
            />
            <div className="grid gap-5 sm:grid-cols-2">
                <Champ
                    label="Code postal"
                    name="codePostal"
                    autoComplete="postal-code"
                    inputMode="numeric"
                    pattern="[0-9]{5}"
                    data-message-format="Saisissez un code postal à 5 chiffres."
                    defaultValue={donnees?.codePostal ?? ""}
                    erreur={erreurs.codePostal}
                />
                <Champ
                    label="Ville"
                    name="ville"
                    autoComplete="address-level2"
                    defaultValue={donnees?.ville ?? ""}
                    erreur={erreurs.ville}
                />
            </div>
            <Actions envoi={envoi} onAnnuler={onAnnuler} />
            {message && <Alerte type="erreur">{message}</Alerte>}
        </form>
    );
}

function BlocAdresse({ adresse, etat, onMisAJour }) {
    const edition = useEdition();

    let contenu;
    if (etat === "chargement") {
        contenu = <p className="text-gray-600">Chargement…</p>;
    } else if (etat === "erreur") {
        contenu = <Alerte type="erreur">Votre adresse n’est pas disponible pour le moment.</Alerte>;
    } else if (edition.enEdition) {
        contenu = (
            <FormulaireAdresse
                donnees={adresse}
                onAnnuler={edition.annuler}
                onSucces={(misAJour) => {
                    onMisAJour(misAJour);
                    edition.terminer("Votre adresse a été mise à jour.");
                }}
            />
        );
    } else if (!adresse) {
        contenu = <p className="text-gray-600">Aucune adresse renseignée.</p>;
    } else {
        contenu = (
            <dl className="grid gap-5 sm:grid-cols-2">
                <Info label="Adresse" valeur={adresse.adresse} />
                <Info label="Complément d’adresse" valeur={adresse.complementAdresse} />
                <Info label="Code postal" valeur={adresse.codePostal} />
                <Info label="Ville" valeur={adresse.ville} />
            </dl>
        );
    }

    return (
        <Bloc
            titre="Adresse"
            edition={edition}
            libelleBouton={adresse ? "Modifier" : "Ajouter"}
            desactive={etat !== "ok"}
        >
            {contenu}
        </Bloc>
    );
}

// bloc mot de passe

function FormulairePassword({ onAnnuler, onSucces }) {
    const { erreurs, surSortie, surSaisie, validerTout } = useValidation(reglePassword);
    const { envoi, message, lancer } = useEnvoi();

    function handleSubmit(event) {
        event.preventDefault();
        const formulaire = event.currentTarget;
        if (!validerTout(formulaire)) return;
        const champs = Object.fromEntries(new FormData(formulaire));

        lancer(async () => {
            await utilisateursApi.modifierPassword(champs.ancien, champs.nouveau);
            onSucces();
        });
    }

    return (
        <form className="space-y-5" noValidate onSubmit={handleSubmit} onBlur={surSortie} onChange={surSaisie}>
            <Champ
                label="Mot de passe actuel"
                name="ancien"
                type="password"
                autoComplete="current-password"
                erreur={erreurs.ancien}
                autoFocus
            />
            <Champ
                label="Nouveau mot de passe"
                name="nouveau"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                aide="Entre 8 et 72 caractères."
                erreur={erreurs.nouveau}
            />
            <Champ
                label="Confirmer le nouveau mot de passe"
                name="confirmation"
                type="password"
                autoComplete="new-password"
                erreur={erreurs.confirmation}
            />
            <Actions envoi={envoi} onAnnuler={onAnnuler} />
            {message && <Alerte type="erreur">{message}</Alerte>}
        </form>
    );
}

function BlocMotDePasse() {
    const edition = useEdition();

    return (
        <Bloc titre="Mot de passe" edition={edition}>
            {edition.enEdition ? (
                <FormulairePassword
                    onAnnuler={edition.annuler}
                    onSucces={() => edition.terminer("Votre mot de passe a été modifié.")}
                />
            ) : (
                <p className="text-gray-600">Votre mot de passe n’est jamais affiché.</p>
            )}
        </Bloc>
    );
}

// bloc intéressé par la formation

function BlocInteresse({ utilisateur, onMisAJour }) {
    const id = useId();
    const [envoi, setEnvoi] = useState(false);
    const [erreur, setErreur] = useState("");

    async function basculer(event) {
        const coche = event.target.checked;
        setErreur("");
        setEnvoi(true);
        try {
            onMisAJour(await utilisateursApi.modifierIsInteresse(coche));
        } catch (e) {
            setErreur(e.message); // la case reste sur son ancienne valeur (elle suit l'utilisateur du contexte)
        } finally {
            setEnvoi(false);
        }
    }

    return (
        <section className="rounded-xl border border-slate-200 p-5 sm:p-6">
            <div className="flex items-start gap-3">
                <input
                    id={id}
                    type="checkbox"
                    checked={Boolean(utilisateur.isInteresse)}
                    onChange={basculer}
                    disabled={envoi}
                    className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#212684]"
                />
                <label htmlFor={id} className="cursor-pointer text-sm leading-6 text-gray-700">
                    Je souhaite être comptabilisé parmi les personnes intéressées par la formation.
                    <span className="block text-gray-600">Enregistré automatiquement.</span>
                </label>
            </div>
            {erreur && (
                <div className="mt-4">
                    <Alerte type="erreur">{erreur}</Alerte>
                </div>
            )}
        </section>
    );
}

export default function MesInformations(){
    const { utilisateur, setUtilisateur } = useAuth();
    const [adresse, setAdresse] = useState(null);
    const [etatAdresse, setEtatAdresse] = useState("chargement");

    useEffect(() => {
        utilisateursApi.monAdresse()
            .then((a) => {
                setAdresse(a);
                setEtatAdresse("ok");
            })
            .catch(() => setEtatAdresse("erreur"));
    }, []);

    if (!utilisateur) return null;

    return(
        <section>
            <div className="max-w-7xl">
                <h2 className="text-2xl font-bold text-gray-900">Mes informations</h2>
                <p className="mt-1 text-gray-600">Consultez et modifiez les informations de votre compte.</p>
            </div>
            <div className="mt-8 space-y-6">
                <BlocProfil utilisateur={utilisateur} onMisAJour={setUtilisateur} />
                <BlocAdresse adresse={adresse} etat={etatAdresse} onMisAJour={setAdresse} />
                <BlocMotDePasse />
                <BlocInteresse utilisateur={utilisateur} onMisAJour={setUtilisateur} />
            </div>
        </section>
    )
}