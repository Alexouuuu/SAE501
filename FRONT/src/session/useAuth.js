import { createContext, useContext } from "react";

// Contexte partagé dans tout le site
export const AuthContext = createContext(null);

// Infos de l'utilisateur, dans n'importe quel composant :
// const { utilisateur, estConnecte, estAdmin, login, logout } = useAuth();
export function useAuth() {
    return useContext(AuthContext);
}
