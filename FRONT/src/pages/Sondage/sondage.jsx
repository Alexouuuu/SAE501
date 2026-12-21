// seb

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import TitreProps from "../../composants/miseEnPage/titreProps";
import BannerHead from "../../composants/miseEnPage/bannerHead";
import Filarial from "../../composants/navigation/filArial";
import MessageInfo from "../auth/AuthComp/MessageInfo";
import Alerte from "../../Admin/CategoriesAdmin/composantsAdmin/Alerte";

import QuestionSondage from "./QuestionSondage";
import { sondageApi } from "../../services/api";
import { RiMailSendLine } from "react-icons/ri";

// TEMPORAIRE (tests en local) : /sondage s'ouvre aussi sans jeton.
// Mettre à false pour n'accepter que les liens reçus par mail (même réglage côté back)
const ACCES_SANS_JETON = true;

export default function Sondage() {
    // Lien du mail : /sondage?jeton=... (le jeton prouve l'inscription à la JPO)
    const [parametres] = useSearchParams();
    const jeton = parametres.get("jeton");

    const [questions, setQuestions] = useState([]);
    const [reponses, setReponses] = useState({});
    // "chargement" | "invalide" | "ouvert" | "envoye"
    const [etat, setEtat] = useState(jeton || ACCES_SANS_JETON ? "chargement" : "invalide");
    const [envoi, setEnvoi] = useState(false);
    const [erreur, setErreur] = useState("");

    // Vérifie le lien puis charge les questions
    useEffect(() => {
        if (!jeton && !ACCES_SANS_JETON) return;
        let ignore = false;

        // Sans jeton (mode temporaire), pas de vérification du lien
        const verification = jeton ? sondageApi.lien(jeton) : Promise.resolve({ dejaRepondu: false });
        Promise.all([verification, sondageApi.questions()])
            .then(([lien, listeQuestions]) => {
                if (ignore) return;
                setQuestions(listeQuestions);
                setEtat(lien.dejaRepondu ? "envoye" : "ouvert");
            })
            .catch(() => !ignore && setEtat("invalide"));
        return () => {
            ignore = true;
        };
    }, [jeton]);

    // Envoi des réponses, dans l'ordre des questions
    async function envoyer(event) {
        event.preventDefault();
        setEnvoi(true);
        setErreur("");
        try {
            await sondageApi.repondre(jeton, questions.map((_, i) => reponses[i]));
            setEtat("envoye");
        } catch (e) {
            setErreur(e.message);
        } finally {
            setEnvoi(false);
        }
    }

    return (
        <section className="min-h-screen">
            <TitreProps titre={"Sondage JPO"} />
            <BannerHead />
            <Filarial titrePage={"Sondage JPO"} />

            <div className="mx-auto my-10 w-[90%] max-w-4xl rounded-md border border-gray-300 bg-white px-8 py-8 lg:w-[80%]">
                <h2 className="mb-2 text-3xl font-bold text-gray-900">Votre avis sur la JPO</h2>
                <p className="mb-6 text-sm italic leading-relaxed text-gray-500">Vos réponses sont anonymisées</p>

                {etat === "chargement" && <p className="text-sm text-gray-500">Chargement…</p>}
                {etat === "invalide" && (
                    <MessageInfo>Ce lien de sondage n'est pas valide. Utilisez le lien reçu par mail après la JPO.</MessageInfo>
                )}
                {etat === "envoye" && <MessageInfo>Merci ! Vos réponses ont bien été enregistrées.</MessageInfo>}
                {etat === "ouvert" && (
                    <form onSubmit={envoyer} className="flex flex-col gap-8">
                        {questions.map((q, i) => (
                            <QuestionSondage
                                key={q.question}
                                index={i}
                                {...q}
                                valeur={reponses[i]}
                                onChange={(r) => setReponses({ ...reponses, [i]: r })}
                            />
                        ))}

                        <Alerte type="erreur">{erreur}</Alerte>
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={envoi || Object.keys(reponses).length < questions.length}
                                className="flex cursor-pointer items-center gap-2 rounded-md bg-[#31379A] p-3 text-sm font-medium text-white transition duration-200 hover:bg-[#4146aa] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[#31379A]"
                            >
                                <p>{envoi ? "Envoi…" : "Envoyer"}</p>
                                <RiMailSendLine />
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </section>
    );
}
