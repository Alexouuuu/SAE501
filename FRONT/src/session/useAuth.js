import { createContext, useContext } from "react";

// Contexte partagé dans tout le site
export const AuthContext = createContext(null);

// À utiliser dans n'importe quel composant qui a besoin des infos de l'utilisateur
// const { utilisateur, estConnecte, estAdmin, chargement, login, register, logout } = useAuth();
export function useAuth() {
    return useContext(AuthContext);
}
