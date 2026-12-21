import { useId, useState } from "react";
import { useAuth } from "../../../../session/useAuth";
import { utilisateursApi } from "../../../../services/api";
import { Alerte } from "./Carte";

// Case « intéressé par la formation », enregistrée dès qu'on la coche
export default function Interesse() {
    const { utilisateur, setUtilisateur } = useAuth();
    const id = useId();
    const [envoi, setEnvoi] = useState(false);
    const [erreur, setErreur] = useState("");

    async function basculer(event) {
        const coche = event.target.checked;
        setErreur("");
        setEnvoi(true);
        try {
            setUtilisateur(await utilisateursApi.modifierIsInteresse(coche));
        } catch (e) {
            setErreur(e.message);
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