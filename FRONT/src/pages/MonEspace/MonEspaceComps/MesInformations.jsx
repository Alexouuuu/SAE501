import { useAuth } from "../../../session/useAuth";
import Profil from "./MesInformationsComps/Profil";
import Adresse from "./MesInformationsComps/Adresse";
import MotDePasse from "./MesInformationsComps/MotDePasse";
import Interesse from "./MesInformationsComps/Interesse";

export default function MesInformations() {
    const { utilisateur } = useAuth();

    if (!utilisateur) return null;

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
            </div>
        </section>
    );
}
