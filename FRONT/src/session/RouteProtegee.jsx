import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./useAuth";
import Loading from "../composants/animations/loading";

// vérifie si on est bien connecté

// <Route path="/admin/dashboard" element={<RouteProtegee admin><DashBoardAdmin /></RouteProtegee>} />

// le cookie de session fait tout le boulot mais ici on évite juste d'afficher la page.
export default function RouteProtegee({ admin = false, children }) {
    const { chargement, estConnecte, estAdmin } = useAuth();
    const { pathname, search } = useLocation();

    // Le back n'a pas encore dit si la session est valide : on attend avant de rediriger
    if (chargement) return <Loading />;

    // Pas connecté : page de connexion, puis retour sur la page demandée
    if (!estConnecte) return <Navigate to="/auth" replace state={{ depuis: pathname + search }} />;

    // Connecté mais pas admin : retour à l'accueil
    if (admin && !estAdmin) return <Navigate to="/" replace />;

    return children;
}
