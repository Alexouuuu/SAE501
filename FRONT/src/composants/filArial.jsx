// maxime derènes

import { Link, useLocation } from "react-router-dom";

// Rubrique déduite du début de l'URL (mêmes noms que les menus de la navbar)
const RUBRIQUES = {
    mmi: "BUT MMI",
    jpo: "JPO",
    admin: "Admin",
};

function Separateur() {
    return <span aria-hidden="true" className="text-xs text-gray-400">/</span>;
}

export default function Filarial({ titrePage }) {
    const { pathname } = useLocation();
    const rubrique = RUBRIQUES[pathname.split("/")[1]?.toLowerCase()];

    return (
        <nav aria-label="Fil d'Ariane" className="flex w-full h-10 items-center border border-black/20 px-2 md:pl-20">
            <ol className="flex w-full flex-row items-center justify-center space-x-2 md:justify-start">
                <li>
                    <Link to="/" className="text-xs hover:underline font-bold uppercase tracking-[0.2em] hover:text-black transition-colors cursor-pointer">
                        Accueil
                    </Link>
                </li>
                
                {rubrique && (
                    <li className="flex items-center space-x-2">
                        <Separateur />
                        <span className="text-xs uppercase tracking-[0.2em] text-gray-500">
                            {rubrique}
                        </span>
                    </li>
                )}

                {titrePage && (
                    <li className="flex items-center space-x-2">
                        <Separateur />
                        <span aria-current="page" className="text-xs uppercase tracking-[0.2em] text-[#212684] font-medium">
                            {titrePage}
                        </span>
                    </li>
                )}
            </ol>
        </nav>
    );
}
