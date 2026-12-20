//seb
import { useEffect, useState } from "react";
import { jposApi, sondageApi } from "../../../services/api";
import Alerte from "./Alerte";

export default function ResultatsSondage() {
    const [questions, setQuestions] = useState([]);
    const [jpos, setJpos] = useState([]);
    const [idJpo, setIdJpo] = useState(""); // "" = toutes les JPO
    const [resultats, setResultats] = useState([]);
    const [erreur, setErreur] = useState("");

    // Questions et liste des JPO (pour le filtre) : une seule fois.
    useEffect(() => {
        Promise.all([sondageApi.questions(), jposApi.lister()])
            .then(([q, listeJpos]) => {
                setQuestions(q);
                setJpos([...listeJpos].sort((a, b) => new Date(b.date) - new Date(a.date)));
            })
            .catch((e) => setErreur(e.message));
    }, []);

    // Résultats : rechargés à chaque changement de filtre.
    useEffect(() => {
        let ignore = false;
        sondageApi
            .resultats(idJpo || null)
            .then((r) => !ignore && setResultats(r))
            .catch((e) => !ignore && setErreur(e.message));
        return () => {
            ignore = true;
        };
    }, [idJpo]);

    return (
        <>
            <Alerte type="erreur">{erreur}</Alerte>
            <label className="mt-4 block text-sm font-medium text-gray-700">
                JPO
                <select
                    value={idJpo}
                    onChange={(e) => setIdJpo(e.target.value)}
                    className="mt-1 block w-full max-w-sm rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-[#212684] focus:ring-2 focus:ring-[#212684]/20"
                >
                    <option value="">Toutes les JPO</option>
                    {jpos.map((jpo) => (
                        <option key={jpo.idJpo} value={jpo.idJpo}>
                            {jpo.titre} ({jpo.date})
                        </option>
                    ))}
                </select>
            </label>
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
