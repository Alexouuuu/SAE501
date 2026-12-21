// seb

// Question à choix unique : chaque réponse est identifiée par une lettre (A, B, C…)
export default function QuestionSondage({ index, question, choix, valeur, onChange }) {
    return (
        <fieldset>
            <legend className="mb-3 text-sm font-semibold text-gray-700">{index + 1}. {question}</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {choix.map((texte, i) => {
                    const lettre = String.fromCharCode(65 + i);
                    return (
                        <label
                            key={texte}
                            className={`flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-sm transition ${
                                valeur === lettre
                                    ? "border-[#212684] bg-[#212684]/5 text-[#212684]"
                                    : "border-gray-300 text-gray-700 hover:border-[#212684]/50"
                            }`}
                        >
                            <input
                                type="radio"
                                name={`question-${index}`}
                                checked={valeur === lettre}
                                onChange={() => onChange(lettre)}
                                className="h-4 w-4 shrink-0 accent-[#212684]"
                            />
                            {texte}
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
}
