// maxime derènes

import { Link, useLocation } from "react-router-dom";
import { HiChevronLeft } from "react-icons/hi2";

// Rubrique déduite du début de l'URL (mêmes noms que les menus de la navbar)
const RUBRIQUES = {
    mmi: "BUT MMI",
    jpo: "JPO",
    admin: "Admin",
};

// Plus petit et moins espacé sur mobile, pour tenir sur une seule ligne
const texteClassName = "whitespace-nowrap text-[11px] uppercase tracking-wide md:text-xs md:tracking-[0.2em]";

function Separateur({ className = "" }) {
    return <span aria-hidden="true" className={`text-xs text-gray-400 ${className}`}>/</span>;
}

// Sur mobile, une page qui a un `parent` n'affiche que « < Parent / Page » : le reste ne tient pas en largeur.

export default function Filarial({ titrePage, parent }) {
    const { pathname } = useLocation();
    const rubrique = RUBRIQUES[pathname.split("/")[1]?.toLowerCase()];

    return (
        <nav aria-label="Fil d'Ariane" className="flex w-full min-h-10 items-center border border-black/20 px-2 md:pl-20">
            <ol className="flex w-full min-w-0 flex-row items-center justify-center space-x-2 md:justify-start">
                <li className={`shrink-0 ${parent ? "hidden md:block" : ""}`}>
                    <Link to="/" className={`${texteClassName} hover:underline transition-colors cursor-pointer`}>
                        Accueil
                    </Link>
                </li>
                
                {rubrique && (
                    <li className={`shrink-0 items-center space-x-2 ${parent ? "hidden md:flex" : "flex"}`}>
                        <Separateur />
                        <span className={`${texteClassName} text-gray-500`}>
                            {rubrique}
                        </span>
                    </li>
                )}

                {parent && (
                    <li className="flex shrink-0 items-center space-x-2">
                        <Separateur className="hidden md:inline" />
                        <Link to={parent.url} className={`${texteClassName} inline-flex items-center gap-1 transition-colors text-black hover:underline`}>
                            <HiChevronLeft aria-hidden="true" className="h-4 w-4 md:hidden" />
                            {parent.nom}
                        </Link>
                    </li>
                )}

                {titrePage && (
                    <li className="flex min-w-0 items-center space-x-2">
                        <Separateur />
                        <span aria-current="page" title={titrePage} className={`${texteClassName} truncate text-[#212684] font-medium`}>
                            {titrePage}
                        </span>
                    </li>
                )}
            </ol>
        </nav>
    );
}
