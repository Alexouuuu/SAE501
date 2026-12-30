const EXEMPLES = [
    ["Gras", "**texte**"],
    ["Italique", "*texte*"],
    ["Sous-titre", "## Mon sous-titre"],
    ["Liste", "- élément (un par ligne)"],
    ["Lien", "[texte](https://exemple.fr)"],
];

// Mise en forme possible affiché sous le champ de texte
export default function AideMarkdown() {
    return (
        <div className="rounded-lg bg-mmi-bleu/5 px-4 py-3 text-sm text-slate-700">
            <p>Pour mettre en forme le texte, écrivez :</p>
            <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
                {EXEMPLES.map(([nom, code]) => (
                    <li key={nom}>{nom} : <code className="font-semibold text-mmi-bleu">{code}</code></li>
                ))}
            </ul>
            <p className="mt-2">Laissez une ligne vide pour changer de paragraphe.</p>
        </div>
    );
}