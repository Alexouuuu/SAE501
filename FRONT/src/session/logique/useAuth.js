import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

// const { utilisateur, estConnecte, estAdmin, login, logout } = useAuth();
export function useAuth() {
    return useContext(AuthContext);
}
