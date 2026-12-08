import { useEffect, useState } from "react";
import { authApi } from "../services/api";
import { AuthContext } from "./useAuth";

// principe d'utilisation :

// a l'import dans un composant :

// import { useAuth } from "../context/useAuth";
// const { utilisateur, estConnecte, estAdmin, chargement, login, register, logout } = useAuth();
// {estConnecte ? <p>Bonjour {utilisateur.prenom}</p> : <Link to="/auth">Se connecter</Link>}

// ---------------

// garde en mémoire l'utilisateur connecté
export default function AuthProvider({ children }) {
    const [utilisateur, setUtilisateur] = useState(null); // null = personne n'est connecté
    const [chargement, setChargement] = useState(true);   // true tant que le back n'a pas répondu

    // Au chargement du site on demande au back si le cookie de session est encore valide
    useEffect(() => {
        authApi.session()
            .then((u) => setUtilisateur(u))
            .catch(() => setUtilisateur(null)) // 401 = pas connecté
            .finally(() => setChargement(false));
    }, []);

    async function login(email, password) {
        const u = await authApi.login(email, password);
        setUtilisateur(u);
        return u;
    }

    async function register(donnees) {
        const u = await authApi.register(donnees);
        setUtilisateur(u);
        return u;
    }

    async function logout() {
        try {
            await authApi.logout();
        } finally {
            setUtilisateur(null); // même si le back ne répond pas, on déconnecte côté front
        }
    }

    const valeur = {
        utilisateur,                               // { idUtilisateur, prenom, nom, email, role, ... } ou null
        chargement,
        estConnecte: utilisateur !== null,
        estAdmin: utilisateur?.role === "ADMIN",
        login,
        register,
        logout,
        setUtilisateur,                            // pour mettre à jour après une modif du profil
    };

    return <AuthContext value={valeur}>{children}</AuthContext>;
}
