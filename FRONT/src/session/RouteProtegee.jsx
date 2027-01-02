import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./logique/useAuth";
import Loading from "../composants/animations/loading";

// N'affiche la page qu'aux utilisateurs connectés (et admins avec `admin`).
// La vraie protection reste le cookie de session, vérifié par le back.
// <RouteProtegee admin><DashBoardAdmin /></RouteProtegee>
export default function RouteProtegee({ admin = false, children }) {
    const { chargement, estConnecte, estAdmin } = useAuth();
    const { pathname, search } = useLocation();

    // Le back n'a pas encore dit si la session est valide : on attend avant de rediriger
    if (chargement) return <Loading />;

    if (!estConnecte) return <Navigate to="/auth" replace state={{ depuis: pathname + search }} />;

    if (admin && !estAdmin) return <Navigate to="/" replace />;

    return children;
}
