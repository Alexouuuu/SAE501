//seb
import { useEffect, useState } from "react";
import TitreProps from "../../composants/miseEnPage/titreProps";
import BannerHead from "../../composants/miseEnPage/bannerHead";
import Filarial from "../../composants/navigation/filArial";
import MessageInfo from "../auth/AuthComp/MessageInfo";
import Alerte from "../../Admin/CategoriesAdmin/composantsAdmin/Alerte";
import QuestionSondage from "./QuestionSondage";
import { sondageApi } from "../../services/api";
import { RiMailSendLine } from "react-icons/ri";

export default function Sondage() {
    const [questions, setQuestions] = useState([]);
    const [reponses, setReponses] = useState({});
    const [envoye, setEnvoye] = useState(localStorage.getItem("sondageJPO") === "1");
    const [erreur, setErreur] = useState("");

    useEffect(() => {
        sondageApi.questions().then(setQuestions).catch((e) => setErreur(e.message));
    }, []);

    async function envoyer(event) {
        event.preventDefault();
        try {
            await sondageApi.repondre(questions.map((_, i) => reponses[i]));
            localStorage.setItem("sondageJPO", "1");
            setEnvoye(true);
        } catch (e) {
            setErreur(e.message);
        }
    }

    return (
        <section className="min-h-screen">
            <TitreProps titre={"Sondage JPO"} />
            <BannerHead />
            <Filarial titrePage={"Sondage JPO"} />
            <div className="mx-auto my-10 w-[90%] max-w-4xl rounded-md border border-gray-300 bg-white px-8 py-8 lg:w-[80%]">
                <h2 className="mb-2 text-3xl font-bold text-gray-900">Votre avis sur la JPO</h2>
                <p className="mb-6 text-sm italic leading-relaxed text-gray-500">Moins d'une minute, vos réponses sont anonymes.</p>
                {envoye ? (
                    <MessageInfo>Merci ! Vos réponses ont bien été enregistrées.</MessageInfo>
                ) : (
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
                                disabled={!questions.length || Object.keys(reponses).length < questions.length}
                                className="flex cursor-pointer items-center gap-2 rounded-md bg-[#31379A] p-3 text-sm font-medium text-white transition duration-200 hover:bg-[#4146aa] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[#31379A]"
                            >
                                <p>Envoyer</p>
                                <RiMailSendLine />
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </section>
    );
}
