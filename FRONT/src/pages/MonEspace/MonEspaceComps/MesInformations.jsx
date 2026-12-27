import { useAuth } from "../../../session/useAuth";
import Spinner from "../../../composants/animations/Spinner";
import Profil from "./MesInformationsComps/Profil";
import Adresse from "./MesInformationsComps/Adresse";
import MotDePasse from "./MesInformationsComps/MotDePasse";
import Interesse from "./MesInformationsComps/Interesse";
import SupprimerCompte from "./MesInformationsComps/SupprimerCompte";

// Onglet « Mes informations » : une carte par partie du compte
export default function MesInformations() {
    const { utilisateur, estAdmin } = useAuth();

    // Compte pas encore récupéré : spinner au lieu d'une page vide
    if (!utilisateur) return <Spinner label="Chargement de vos informations…" />;

    return (
        <section>
            <div className="max-w-7xl">
                <h2 className="text-2xl font-bold text-gray-900">Mes informations</h2>
                <p className="mt-1 text-gray-600">Consultez et modifiez les informations de votre compte.</p>
            </div>

            <div className="mt-8 space-y-6">
                <Profil />
                <Adresse />
                <MotDePasse />
                <Interesse />
                {!estAdmin && <SupprimerCompte />}
            </div>
        </section>
    );
}
