import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../../session/useAuth";
import Champ from "./Champ";
import MessageInfo from "./MessageInfo";
import useValidation from "./useValidation";

const lienClassName =
    "cursor-pointer font-semibold text-[#212684] underline underline-offset-4 hover:decoration-[#92c56e] hover:decoration-2";

// Formulaire de connexion ; onCreateAccount ouvre l'inscription (absent si elle est fermée)
export default function Connexion({ onCreateAccount }) {
    const [message, setMessage] = useState("");
    const [erreurConnexion, setErreurConnexion] = useState("");
    const { erreurs, surSortie, surSaisie, validerTout } = useValidation();
    const { login } = useAuth();
    const navigate = useNavigate();
    // Page demandée avant d'être renvoyé vers la connexion (voir RouteProtegee)
    const depuis = useLocation().state?.depuis;

    async function handleSubmit(event) {
        event.preventDefault();
        setMessage("");
        setErreurConnexion("");
        const formulaire = event.currentTarget; // à lire avant le await (React le remet à null)
        if (!validerTout(formulaire)) return;

        const { email, password } = formulaire.elements;
        try {
            const utilisateur = await login(email.value, password.value);
            const accueil = utilisateur.role === "ADMIN" ? "/admin/dashboard" : "/";
            navigate(depuis ?? accueil, { replace: true });
        } catch (erreur) {
            setErreurConnexion(erreur.message);
        }
    }

    return (
        <div className="pt-7">
            <h2 className="text-2xl font-bold text-gray-900">Ravi de vous revoir</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600">
                Connectez-vous à votre espace.
            </p>

            <form
                className="mt-7 space-y-5"
                noValidate
                onSubmit={handleSubmit}
                onBlur={surSortie}
                onChange={surSaisie}
            >
                <Champ
                    label="Adresse e-mail"
                    name="email"
                    type="email"
                    autoComplete="email"
                    erreur={erreurs.email}
                />

                <div>
                    <Champ
                        label="Mot de passe"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        erreur={erreurs.password}
                    />
                    <div className="mt-2 text-right">
                        <button
                            type="button"
                            className={`${lienClassName} text-sm`}
                            onClick={() => {
                                setErreurConnexion("");
                                setMessage("La réinitialisation du mot de passe n'est pas encore disponible.")
                            }}
                        >
                            Mot de passe oublié ?
                        </button>
                    </div>
                </div>

                <button
                    type="submit"
                    className="w-full cursor-pointer rounded-md bg-[#212684] px-5 py-3 font-semibold text-white transition hover:bg-[#3c3792] focus:outline-none focus:ring-2 focus:ring-[#212684] focus:ring-offset-2"
                >
                    Se connecter
                </button>
            </form>

            {erreurConnexion && (
                <p className="mt-5 rounded-md border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700" role="alert">
                    {erreurConnexion}
                </p>
            )}
            {message && <MessageInfo>{message}</MessageInfo>}

            {/* Pas de lien vers l'inscription quand elle n'est pas disponible (JPO fermée) */}
            {onCreateAccount && (
                <p className="mt-5 text-center text-sm text-gray-600">
                    Pas encore de compte ?{" "}
                    <button type="button" className={lienClassName} onClick={onCreateAccount}>
                        Créer un compte
                    </button>
                </p>
            )}
        </div>
    );
}
