// Messages reçus depuis la page Contact
import { useEffect, useState } from "react";
import { FaCheck, FaEnvelope, FaEnvelopeOpenText, FaReply, FaTimes, FaTrash } from "react-icons/fa";

import { contactApi } from "../../services/api";
import { useConfirmation } from "../../composants/modal/useConfirmation";
import BarreRecherche from "../../composants/listes/BarreRecherche";
import CarteMessage from "../../composants/listes/CarteMessage";
import Pagination from "../../composants/listes/pagination";
import SelectFiltre from "../../composants/listes/SelectFiltre";
import Spinner from "../../composants/animations/Spinner";
import Bouton from "../../composants/boutons/Bouton";
import Alerte from "./composantsAdmin/Alerte";
import FormulaireReponse from "./composantsAdmin/FormulaireReponse";

const MESSAGES_PAR_PAGE = 5;

// Minuscules et sans accents : « helene » trouve « Hélène »
const normaliser = (texte) => texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// Recherche dans l'expéditeur, le sujet et le texte : chaque mot saisi doit être trouvé
function rechercher(messages, recherche) {
    const mots = normaliser(recherche).split(/\s+/).filter(Boolean);
    if (mots.length === 0) return messages;

    return messages.filter(({ nom, prenom, email, sujet, message }) => {
        const texte = normaliser([nom, prenom, email, sujet, message].filter(Boolean).join(" "));
        return mots.every((mot) => texte.includes(mot));
    });
}

// État du message vu par l'admin
function libelleStatut({ lu, reponse }) {
    if (!lu) return "Non lu";
    return reponse ? "Répondu" : "Lu";
}

// Liste des messages : charge tout une fois, puis filtre, trie et pagine côté navigateur
export default function ContactGestion() {
    const confirmer = useConfirmation();
    const [messages, setMessages] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [suppression, setSuppression] = useState(false);
    const [erreur, setErreur] = useState("");
    const [succes, setSucces] = useState("");

    const [idOuvert, setIdOuvert] = useState(null); // un seul message déplié à la fois
    const [idReponse, setIdReponse] = useState(null); // message auquel l'admin est en train de répondre
    const [statut, setStatut] = useState("TOUS");
    const [tri, setTri] = useState("RECENTS");
    const [recherche, setRecherche] = useState("");
    const [page, setPage] = useState(1);

    useEffect(() => {
        let ignore = false;

        contactApi.listerTous()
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

    // Change un filtre, puis revient à la première page et referme le message et la réponse ouverts
    function filtrer(setFiltre, valeur) {
        setFiltre(valeur);
        setPage(1);
        setIdOuvert(null);
        setIdReponse(null);
    }

    // Remplace un message de la liste par la version renvoyée par le back
    function mettreAJour(message) {
        setMessages((liste) => liste.map((element) =>
            element.idMessage === message.idMessage ? message : element
        ));
    }

    // Réponse enregistrée : met le message à jour et ferme le formulaire
    function reponseEnregistree(message) {
        mettreAJour(message);
        setIdReponse(null);
        setErreur("");
        setSucces("La réponse est visible dans l'espace de l'utilisateur.");
    }

    // Déplie ou replie un message ; il est marqué comme lu à la première ouverture
    function basculer(message) {
        if (message.idMessage === idOuvert) {
            setIdOuvert(null);
            return;
        }

        setIdOuvert(message.idMessage);
        if (!message.lu) changerLu(message, true);
    }

    // Passe un message à « Lu » ou « Non lu »
    async function changerLu(message, lu) {
        setErreur("");
        try {
            const misAJour = lu
                ? await contactApi.marquerLu(message.idMessage)
                : await contactApi.marquerNonLu(message.idMessage);
            mettreAJour(misAJour);
            // Un message remis en non lu est replié : le rouvrir le repassera en lu
            if (!lu) setIdOuvert((id) => (id === misAJour.idMessage ? null : id));
        } catch (e) {
            setErreur(e.message);
        }
    }

    // Supprime définitivement un message, après confirmation
    async function supprimer(message) {
        const ok = await confirmer({
            titre: "Supprimer le message",
            message: "Ce message sera définitivement supprimé, y compris dans l'espace de son auteur.",
            libelleConfirmer: "Supprimer",
        });
        if (!ok) return;

        setSuppression(true);
        setErreur("");
        setSucces("");
        try {
            await contactApi.supprimer(message.idMessage);
            setMessages((liste) => liste.filter((element) => element.idMessage !== message.idMessage));
            setSucces("Le message a été supprimé.");
        } catch (e) {
            setErreur(e.message);
        } finally {
            setSuppression(false);
        }
    }

    // Filtre par statut : le message ouvert reste affiché même s'il vient de passer à « Lu »
    const messagesDuStatut = messages.filter(({ lu, idMessage }) =>
        statut === "TOUS" || idMessage === idOuvert || lu === (statut === "LUS")
    );
    const messagesTrouves = rechercher(messagesDuStatut, recherche);
    // Le back renvoie déjà les plus récents en premier
    const messagesTries = tri === "RECENTS" ? messagesTrouves : [...messagesTrouves].reverse();

    const totalPages = Math.ceil(messagesTries.length / MESSAGES_PAR_PAGE);
    const pageCourante = Math.min(page, Math.max(totalPages, 1));
    const messagesPage = messagesTries.slice(
        (pageCourante - 1) * MESSAGES_PAR_PAGE,
        pageCourante * MESSAGES_PAR_PAGE
    );

    const nbNonLus = messages.filter(({ lu }) => !lu).length;

    return (
        <section className="max-w-full">
            <h2 className="text-2xl font-bold text-gray-900">Messages de contact</h2>
            <p className="mt-1 text-gray-600">
                Consultez les messages envoyés depuis la page Contact et répondez-y.
            </p>

            <Alerte type="erreur">{erreur}</Alerte>
            <Alerte type="succes">{succes}</Alerte>

            {messages.length > 0 && (
                <>
                    <div className="mt-5 grid gap-3 md:grid-cols-3">
                        <SelectFiltre
                            label="Statut"
                            largeur="w-full"
                            value={statut}
                            onChange={(valeur) => filtrer(setStatut, valeur)}
                        >
                            <option value="TOUS">Tous les messages</option>
                            <option value="NON_LUS">Non lus</option>
                            <option value="LUS">Lus</option>
                        </SelectFiltre>

                        <SelectFiltre
                            label="Trier par"
                            largeur="w-full"
                            value={tri}
                            onChange={(valeur) => filtrer(setTri, valeur)}
                        >
                            <option value="RECENTS">Plus récents</option>
                            <option value="ANCIENS">Plus anciens</option>
                        </SelectFiltre>

                        <BarreRecherche
                            label="Rechercher"
                            placeholder="Nom, mail, sujet…"
                            largeur="sm:w-full"
                            value={recherche}
                            onChange={(texte) => filtrer(setRecherche, texte)}
                        />
                    </div>

                    <p className="mt-4 text-sm text-slate-600" role="status">
                        {messagesTries.length} message{messagesTries.length > 1 && "s"} affiché{messagesTries.length > 1 && "s"}
                        {" - "}
                        {nbNonLus} non lu{nbNonLus > 1 && "s"} au total
                    </p>
                </>
            )}

            {chargement ? (
                <Spinner label="Chargement des messages…" />
            ) : messages.length === 0 ? (
                !erreur && <p className="mt-6 text-slate-600">Aucun message reçu pour le moment.</p>
            ) : messagesTries.length === 0 ? (
                <p className="mt-4 text-slate-600">Aucun message ne correspond à ces filtres.</p>
            ) : (
                <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                    {messagesPage.map((message) => {
                        const ouvert = message.idMessage === idOuvert;
                        const enReponse = message.idMessage === idReponse;
                        const aUnCompte = message.idUtilisateur !== null;

                        return (
                            <CarteMessage
                                key={message.idMessage}
                                message={message}
                                libelleStatut={libelleStatut(message)}
                                enAttente={!message.lu}
                                ouvert={ouvert || enReponse}
                                expediteur={
                                    <p className="mt-1 text-sm text-slate-600 wrap-anywhere">
                                        {[message.prenom, message.nom].filter(Boolean).join(" ")}
                                        {" - "}
                                        <a
                                            href={`mailto:${message.email}`}
                                            className="text-mmi-bleu underline underline-offset-2"
                                        >
                                            {message.email}
                                        </a>
                                        {!aUnCompte && " (sans compte : répondez par mail)"}
                                    </p>
                                }
                                actions={(coupe) => (
                                    <>
                                        {/* Lire / Réduire seulement si l'aperçu ne montre pas tout le message */}
                                        {coupe && !enReponse && (
                                            <Bouton
                                                Icone={ouvert ? FaTimes : FaEnvelopeOpenText}
                                                aria-expanded={ouvert}
                                                onClick={() => basculer(message)}
                                            >
                                                {ouvert ? "Réduire" : "Lire"}
                                            </Bouton>
                                        )}
                                        {!coupe && !message.lu && (
                                            <Bouton
                                                variante="succes"
                                                Icone={FaCheck}
                                                onClick={() => changerLu(message, true)}
                                            >
                                                Marquer comme lu
                                            </Bouton>
                                        )}
                                        {message.lu && (
                                            <Bouton
                                                variante="neutre"
                                                Icone={FaEnvelope}
                                                onClick={() => changerLu(message, false)}
                                            >
                                                Marquer comme non lu
                                            </Bouton>
                                        )}
                                        {/* Un visiteur sans compte n'a pas d'espace où lire la réponse */}
                                        {aUnCompte && !enReponse && (
                                            <Bouton
                                                Icone={FaReply}
                                                onClick={() => setIdReponse(message.idMessage)}
                                            >
                                                {message.reponse ? "Modifier la réponse" : "Répondre"}
                                            </Bouton>
                                        )}
                                        <Bouton
                                            variante="danger"
                                            Icone={FaTrash}
                                            disabled={suppression}
                                            onClick={() => supprimer(message)}
                                        >
                                            Supprimer
                                        </Bouton>
                                    </>
                                )}
                            >
                                {enReponse && (
                                    <FormulaireReponse
                                        message={message}
                                        onEnregistre={reponseEnregistree}
                                        onAnnuler={() => setIdReponse(null)}
                                    />
                                )}
                            </CarteMessage>
                        );
                    })}
                </div>
            )}

            <Pagination page={pageCourante} totalPages={totalPages} onChange={setPage} className="mt-6" />
        </section>
    );
}
