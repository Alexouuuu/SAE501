import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { contactApi } from "../../../services/api";
import CarteMessage from "../../../composants/listes/CarteMessage";
import Pagination from "../../../composants/listes/pagination";
import Spinner from "../../../composants/animations/Spinner";

const MESSAGES_PAR_PAGE = 5;

// État du message vu par son auteur : envoyé, puis lu, puis répondu
function libelleStatut({ lu, reponse }) {
    if (reponse) return "Répondu";
    return lu ? "Lu par l’équipe" : "Envoyé";
}

// Onglet Mes messages : lit les messages envoyés avec ce compte et leurs réponses (lecture seule)
export default function MesMessages() {
    const [messages, setMessages] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState("");
    const [page, setPage] = useState(1);

    useEffect(() => {
        let ignore = false;

        contactApi.mesMessages()
            .then((liste) => {
                if (!ignore) setMessages(liste);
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

    const totalPages = Math.ceil(messages.length / MESSAGES_PAR_PAGE);
    const messagesPage = messages.slice((page - 1) * MESSAGES_PAR_PAGE, page * MESSAGES_PAR_PAGE);

    return (
        <section>
            <h2 className="text-2xl font-bold text-slate-900">Mes messages</h2>
            <p className="mt-1 text-slate-600">
                Retrouvez les messages envoyés depuis la{" "}
                <Link to="/contact" className="text-mmi-bleu underline underline-offset-2">page Contact</Link>
                {" "}lorsque vous étiez connecté, ainsi que les réponses de l’équipe.
            </p>

            {erreur && (
                <p className="mt-4 rounded-lg bg-red-50 p-3 text-red-700" role="alert">{erreur}</p>
            )}

            {chargement ? (
                <Spinner label="Chargement de vos messages…" />
            ) : messages.length === 0 ? (
                !erreur && <p className="mt-6 text-slate-600">Vous n’avez envoyé aucun message.</p>
            ) : (
                <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">
                    {messagesPage.map((message) => (
                        <CarteMessage
                            key={message.idMessage}
                            message={message}
                            libelleStatut={libelleStatut(message)}
                            enAttente={!message.lu && !message.reponse}
                        />
                    ))}
                </div>
            )}

            <Pagination page={page} totalPages={totalPages} onChange={setPage} className="mt-6" />
        </section>
    );
}
