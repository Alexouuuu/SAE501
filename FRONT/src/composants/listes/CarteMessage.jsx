import { useEffect, useRef, useState } from "react";

// Indique si le texte de l'élément est coupé (line-clamp). Mesuré à l'affichage et à chaque
// changement de largeur ; en pause quand le message est ouvert, car plus rien n'est coupé.
function useTexteCoupe(ouvert) {
    const ref = useRef(null);
    const [coupe, setCoupe] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (ouvert || !element) return;

        const observateur = new ResizeObserver(() => {
            setCoupe(element.scrollHeight > element.clientHeight);
        });
        observateur.observe(element);

        return () => observateur.disconnect();
    }, [ouvert]);

    return [ref, coupe];
}

// Carte d'un message de contact, commune à l'admin et à Mon espace.
// ouvert = false : aperçu sur 2 lignes.
// actions (facultatif) : fonction qui reçoit « coupe » (true si l'aperçu est coupé) et renvoie les boutons.
export default function CarteMessage({ message, libelleStatut, ouvert = true, expediteur, actions }) {
    const [texteRef, coupe] = useTexteCoupe(ouvert);
    const styleStatut = message.lu
        ? "bg-mmi-vert text-white"
        : "bg-yellow-100 text-yellow-800";

    return (
        <article className="border-b border-slate-100 p-4 last:border-b-0 sm:p-5">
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
                        {new Date(message.dateEnvoi).toLocaleString("fr-FR", {
                            dateStyle: "long",
                            timeStyle: "short",
                        })}
                    </time>
                </div>

                {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions(coupe)}</div>}
            </div>

            {/* L'espacement est sur le cadre : sur le texte, line-clamp laisserait voir la 3e ligne */}
            <div className="mt-3 rounded-lg border border-slate-200 px-4 py-3">
                <p
                    ref={texteRef}
                    className={`leading-7 text-slate-700 wrap-anywhere ${ouvert ? "whitespace-pre-line" : "line-clamp-2"}`}
                >
                    {message.message}
                </p>
            </div>
        </article>
    );
}
