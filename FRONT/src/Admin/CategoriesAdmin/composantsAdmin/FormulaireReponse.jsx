import { useState } from "react";
import { FaPaperPlane } from "react-icons/fa";
import { contactApi } from "../../../services/api";
import Bouton from "../../../composants/boutons/Bouton";
import AideMarkdown from "./AideMarkdown";
import Alerte from "./Alerte";

// Formulaire de réponse à un message de contact, prérempli si une réponse existe déjà.
// onEnregistre reçoit le message mis à jour par le back.
export default function FormulaireReponse({ message, onEnregistre, onAnnuler }) {
    const [reponse, setReponse] = useState(message.reponse ?? "");
    const [envoi, setEnvoi] = useState(false);
    const [erreur, setErreur] = useState("");

    const inchangee = reponse.trim() === (message.reponse ?? "");

    async function enregistrer(event) {
        event.preventDefault();
        setEnvoi(true);
        setErreur("");

        try {
            onEnregistre(await contactApi.repondre(message.idMessage, reponse));
        } catch (e) {
            setErreur(e.message);
            setEnvoi(false);
        }
    }

    return (
        <form onSubmit={enregistrer} className="mt-3">
            <label className="block text-sm font-semibold text-slate-700">
                Votre réponse
                <textarea
                    rows="5"
                    required
                    autoFocus
                    maxLength={5000}
                    value={reponse}
                    onChange={(event) => setReponse(event.target.value)}
                    disabled={envoi}
                    placeholder="Écrivez votre réponse ici"
                    className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-4 py-3 font-normal leading-7 text-slate-800 outline-none transition-colors placeholder:text-slate-500 hover:border-mmi-bleu focus:border-mmi-bleu focus:ring-1 focus:ring-mmi-bleu"
                />
            </label>
            <div className="mt-3">
                <AideMarkdown />
            </div>

            <Alerte type="erreur">{erreur}</Alerte>

            <div className="mt-3 flex flex-wrap justify-end gap-2">
                <Bouton variante="neutre" disabled={envoi} onClick={onAnnuler}>
                    Annuler
                </Bouton>
                <Bouton
                    variante="principal"
                    Icone={FaPaperPlane}
                    type="submit"
                    disabled={envoi || !reponse.trim() || inchangee}
                >
                    {envoi ? "Envoi…" : "Envoyer la réponse"}
                </Bouton>
            </div>
        </form>
    );
}
