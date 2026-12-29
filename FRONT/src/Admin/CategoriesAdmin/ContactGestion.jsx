// Ethan
// Configuration du mail du formulaire de contact
import { useEffect, useState } from "react";
import { FaEnvelope, FaSave } from "react-icons/fa";
import { contactApi } from "../../services/api";
import Bouton from "../../composants/boutons/Bouton";
import Alerte from "./composantsAdmin/Alerte";

// Configuration du mail qui reçoit les demandes envoyées depuis la page Contact.
export default function ContactGestion() {
    const [emailReception, setEmailReception] = useState("");
    const [chargement, setChargement] = useState(true);
    const [envoi, setEnvoi] = useState(false);
    const [erreur, setErreur] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        let ignore = false;
        contactApi.lireConfig()
            .then((config) => {
                if (!ignore) setEmailReception(config.emailReception);
            })
            .catch((e) => {
                if (!ignore) setErreur(e.message);
            })
            .finally(() => {
                if (!ignore) setChargement(false);
            });

        return () => {
            ignore = true;
        };
    }, []);

    async function enregistrer(event) {
        event.preventDefault();
        setEnvoi(true);
        setErreur("");
        setMessage("");

        try {
            const config = await contactApi.modifierConfig(emailReception);
            setEmailReception(config.emailReception);
            setMessage("Le mail de réception a été mis à jour.");
        } catch (e) {
            setErreur(e.message);
        } finally {
            setEnvoi(false);
        }
    }

    return (
        <section className="max-w-3xl">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">
                    Configuration du formulaire Contact
                </h2>
                <p className="mt-1 text-gray-600">
                    Définissez l’adresse qui recevra les demandes envoyées depuis la page Contact.
                </p>
            </div>

            <Alerte type="erreur">{erreur}</Alerte>
            <Alerte type="succes">{message}</Alerte>

            {chargement ? (
                <p className="mt-6 text-slate-600" role="status">
                    Chargement de la configuration…
                </p>
            ) : (
                <form
                    onSubmit={enregistrer}
                    className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6"
                >
                    <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mmi-vert/10 text-mmi-vert">
                            <FaEnvelope aria-hidden="true" />
                        </span>
                        <div>
                            <h3 className="text-lg font-bold text-slate-900">
                                Mail de réception
                            </h3>
                            <p className="mt-1 text-sm leading-6 text-slate-600">
                                Cette adresse doit toujours être renseignée.
                                Les utilisateurs répondront depuis leur propre messagerie.
                            </p>
                        </div>
                    </div>

                    <label className="mt-5 block text-sm font-semibold text-slate-700">
                        Adresse email
                        <input
                            type="email"
                            required
                            value={emailReception}
                            onChange={(event) =>
                                setEmailReception(event.target.value)
                            }
                            placeholder="contact@exemple.fr"
                            className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition-colors hover:border-mmi-bleu focus:border-mmi-bleu focus:ring-1 focus:ring-mmi-bleu"
                        />
                    </label>

                    <div className="mt-5 flex justify-end">
                        <Bouton
                            variante="principal"
                            Icone={FaSave}
                            type="submit"
                            disabled={envoi || !emailReception.trim()}
                        >
                            {envoi ? "Enregistrement…" : "Enregistrer"}
                        </Bouton>
                    </div>
                </form>
            )}
        </section>
    );
}
