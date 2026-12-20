//seb
import { useEffect, useState } from "react";
import { sondageApi } from "../../../services/api";
import Alerte from "./Alerte";

export default function ResultatsSondage() {
    const [questions, setQuestions] = useState([]);
    const [resultats, setResultats] = useState([]);
    const [erreur, setErreur] = useState("");

    useEffect(() => {
        Promise.all([sondageApi.questions(), sondageApi.resultats()])
            .then(([q, r]) => {
                setQuestions(q);
                setResultats(r);
            })
            .catch((e) => setErreur(e.message));
    }, []);

    return (
        <>
            <Alerte type="erreur">{erreur}</Alerte>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
                {questions.map(({ question, choix }) => {
                    const nbs = choix.map((_, i) => resultats.find((r) => r.question === question && r.reponse === String.fromCharCode(65 + i))?.total ?? 0);
                    const total = nbs.reduce((a, b) => a + b, 0);
                    return (
                        <article key={question} className="rounded-xl border border-slate-200 p-4">
                            <h3 className="font-semibold text-gray-900">{question}</h3>
                            <p className="mb-3 text-xs text-gray-500">{total} réponse(s)</p>
                            {choix.map((texte, i) => {
                                const pct = total ? Math.round((nbs[i] * 100) / total) : 0;
                                return (
                                    <div key={texte} className="mb-2 text-sm">
                                        <div className="flex justify-between text-gray-700">
                                            <span>{texte}</span>
                                            <span>{pct} %</span>
                                        </div>
                                        <div className="h-2 rounded-full bg-slate-100">
                                            <div className="h-2 rounded-full bg-[#212684]" style={{ width: `${pct}%` }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </article>
                    );
                })}
            </div>
        </>
    );
}
