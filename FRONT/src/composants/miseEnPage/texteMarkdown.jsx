// témi kergastel
import Markdown from "react-markdown";

const STYLE_COMPLET = `space-y-4
    [&_p]:whitespace-pre-line [&_pre]:whitespace-pre-wrap
    [&_h2]:pt-4 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-mmi-bleu
    [&_h3]:pt-2 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-mmi-bleu
    [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6`;

// Aperçu : tout le texte à la suite, coupé à 2 lignes
const STYLE_APERCU = "line-clamp-2 [&_*]:inline";

// Affiche un texte écrit en Markdown (gras, italique, sous-titres, listes, liens)
// apercu : version courte sur 2 lignes.
export default function TexteMarkdown({ children, apercu = false, ref }) {
    return (
        <div
            ref={ref}
            className={`leading-7 text-gray-700 wrap-anywhere
                [&_a]:text-mmi-bleu [&_a]:underline [&_a]:underline-offset-4
                ${apercu ? STYLE_APERCU : STYLE_COMPLET}`}
        >
            <Markdown>{children}</Markdown>
        </div>
    );
}
