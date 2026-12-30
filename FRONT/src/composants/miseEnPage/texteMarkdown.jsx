// témi kergastel
import Markdown from "react-markdown";

// Affiche un texte écrit en Markdown (gras, italique, sous-titres, listes, liens)
export default function TexteMarkdown({ children }) {
    return (
        <div
            className="space-y-4 leading-7 text-gray-700
                [&_p]:whitespace-pre-line
                [&_h2]:pt-4 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-mmi-bleu
                [&_h3]:pt-2 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-mmi-bleu
                [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6
                [&_a]:text-mmi-bleu [&_a]:underline [&_a]:underline-offset-4"
        >
            <Markdown>{children}</Markdown>
        </div>
    );
}