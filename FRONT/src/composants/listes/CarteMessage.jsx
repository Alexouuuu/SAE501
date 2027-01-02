import { useEffect, useRef, useState } from "react";
import TexteMarkdown from "../miseEnPage/texteMarkdown";

const formaterDate = (date) =>
    new Date(date).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" });

// Indique si l'aperçu ne montre pas tout : texte coupé (line-clamp) ou mise en forme aplatie
// (sous-titre, liste…). Mesuré à l'affichage et à chaque changement de largeur ou de texte ;
// en pause quand le message est ouvert, car plus rien n'est coupé.
function useTexteCoupe(texte, ouvert) {
    const ref = useRef(null);
    const [coupe, setCoupe] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (ouvert || !element) return;

        const observateur = new ResizeObserver(() => {
            const misEnForme = element.querySelector(":scope > :not(p)") !== null;
            setCoupe(misEnForme || element.scrollHeight > element.clientHeight);
        });
        observateur.observe(element);

        return () => observateur.disconnect();
    }, [texte, ouvert]);

    return [ref, coupe];
}

// Carte d'un message de contact, commune à l'admin et à Mon espace. Seule la réponse de l'admin est en Markdown.
// enAttente : pastille jaune au lieu de verte.
// ouvert = false : aperçu sur 2 lignes.
// actions (facultatif) : fonction qui reçoit « coupe » (true si l'aperçu est coupé) et renvoie les boutons.
// children (facultatif) : affiché à la place de la réponse, par exemple le formulaire pour la modifier.
export default function CarteMessage({ message, libelleStatut, enAttente, ouvert = true, expediteur, actions, children }) {
    const [messageRef, messageCoupe] = useTexteCoupe(message.message, ouvert);
    const [reponseRef, reponseCoupee] = useTexteCoupe(message.reponse, ouvert);
    const styleStatut = enAttente
        ? "bg-yellow-100 text-yellow-800"
        : "bg-mmi-vert text-white";

    return (
        <article className="rounded-xl border border-slate-300 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="min-w-0 font-bold text-slate-900 wrap-anywhere">
                            {message.sujet}
                        </h3>
                        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${styleStatut}`}>
                            {libelleStatut}
                        </span>
                    </div>

                    {expediteur}

                    <time dateTime={message.dateEnvoi} className="mt-1 block text-xs text-slate-500">
                        {formaterDate(message.dateEnvoi)}
                    </time>
                </div>

                {actions && (
                    <div className="flex flex-wrap gap-2 md:max-w-3/5 md:justify-end">
                        {actions(messageCoupe || reponseCoupee)}
                    </div>
                )}
            </div>

            {/* L'espacement est sur le cadre : sur le texte, line-clamp laisserait voir la 3e ligne */}
            <div className="mt-3 rounded-lg border border-slate-200 px-4 py-3">
                <p
                    ref={messageRef}
                    className={`leading-7 text-slate-700 wrap-anywhere ${ouvert ? "whitespace-pre-line" : "line-clamp-2"}`}
                >
                    {message.message}
                </p>
            </div>

            {children}

            {message.reponse && !children && (
                <div className="mt-3 rounded-lg border border-mmi-bleu/20 bg-mmi-bleu/5 px-4 py-3 sm:ml-8">
                    <p className="mb-1 text-sm font-bold text-mmi-bleu">
                        Réponse de l’équipe
                        <time dateTime={message.dateReponse} className="ml-2 text-xs font-normal text-slate-600">
                            {formaterDate(message.dateReponse)}
                        </time>
                    </p>
                    <TexteMarkdown ref={reponseRef} apercu={!ouvert}>{message.reponse}</TexteMarkdown>
                </div>
            )}
        </article>
    );
}
