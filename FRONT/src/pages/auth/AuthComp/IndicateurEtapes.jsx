import { FaCheck } from "react-icons/fa";

// Classes et texte lu selon l'état de l'étape
const pastilleClassName = {
    terminee: "bg-[#92c56e] text-[#212684]",
    active: "bg-[#212684] text-white",
    avenir: "border-2 border-gray-300 bg-white text-gray-500",
};

const libelleClassName = {
    terminee: "text-[#212684] underline-offset-4 group-hover:underline group-hover:decoration-[#92c56e] group-hover:decoration-2",
    active: "text-gray-900",
    avenir: "text-gray-500",
};

const etatLu = {
    terminee: "terminée, revenir à cette étape",
    active: "en cours",
    avenir: "à venir",
};

// Progression d'un formulaire par étapes.
// Les étapes déjà validées sont cliquables pour revenir en arrière.
export default function IndicateurEtapes({ etapes, etapeActive, onAllerA }) {
    return (
        <ol aria-label="Progression de l'inscription" className="flex items-center">
            {etapes.map((titre, index) => {
                const etat = index < etapeActive ? "terminee" : index === etapeActive ? "active" : "avenir";

                const contenu = (
                    <>
                        <span
                            aria-hidden="true"
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold transition ${pastilleClassName[etat]}`}
                        >
                            {etat === "terminee" ? <FaCheck className="h-3.5 w-3.5" /> : index + 1}
                        </span>
                        <span aria-hidden="true" className={`hidden text-sm font-semibold sm:inline ${libelleClassName[etat]}`}>
                            {titre}
                        </span>
                        <span className="sr-only">
                            Étape {index + 1} : {titre} ({etatLu[etat]})
                        </span>
                    </>
                );

                return (
                    <li key={titre} className="flex flex-1 items-center gap-3 last:flex-none">
                        {etat === "terminee" ? (
                            <button
                                type="button"
                                onClick={() => onAllerA(index)}
                                className="group flex cursor-pointer items-center gap-2 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#212684] focus-visible:ring-offset-2"
                            >
                                {contenu}
                            </button>
                        ) : (
                            <div className="flex items-center gap-2" aria-current={etat === "active" ? "step" : undefined}>
                                {contenu}
                            </div>
                        )}
                        {index < etapes.length - 1 && (
                            <span
                                aria-hidden="true"
                                className={`h-0.5 flex-1 rounded-full transition ${etat === "terminee" ? "bg-[#92c56e]" : "bg-gray-200"}`}
                            />
                        )}
                    </li>
                );
            })}
        </ol>
    );
}
