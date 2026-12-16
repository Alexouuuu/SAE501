import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";

// reprend le même style que la navbar a peu près

const boutonClassName =
    "inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mmi-bleu";
const inactifClassName =
    "border-slate-300 bg-white text-mmi-bleu enabled:hover:border-mmi-bleu disabled:cursor-not-allowed disabled:opacity-40";
const actifClassName =
    "border-mmi-bleu bg-mmi-bleu text-white";

function pagesVisibles(page, totalPages) {
    const pages = [];
    for (let numero = 1; numero <= totalPages; numero++) {
        const visible = numero === 1 || numero === totalPages || Math.abs(numero - page) <= 1;
        if (visible) pages.push(numero);
        else if (typeof pages.at(-1) === "number") pages.push(`trou-${numero}`);
    }
    return pages;
}

// Pour le moment, la pagination permet juste de découper ce qui est charger, on charge tout
// vu que le site est pas aussi gros cela poserait pas problème sur des choses comme les projets mais pour des trucs
// comme les utilisateurs ça pourrait devenir lourd

// <Pagination page={page} totalPages={5} onChange={setPage} />   (page commence à 1)
export default function Pagination({ page, totalPages, onChange, className = "" }) {
    if (totalPages <= 1) return null;

    return (
        <nav aria-label="Pagination" className={`flex items-center justify-center gap-2 ${className}`}>
            <button
                type="button"
                onClick={() => onChange(page - 1)}
                disabled={page === 1}
                aria-label="Page précédente"
                className={`${boutonClassName} ${inactifClassName}`}
            >
                <HiChevronLeft aria-hidden="true" className="h-5 w-5" />
                <span className="hidden md:inline">Précédent</span>
            </button>

            <p className="px-3 text-sm font-semibold text-mmi-bleu sm:hidden">
                Page {page} sur {totalPages}
            </p>

            <ul className="hidden items-center gap-2 sm:flex">
                {pagesVisibles(page, totalPages).map((element) => (
                    <li key={element}>
                        {typeof element === "number" ? (
                            <button
                                type="button"
                                onClick={() => onChange(element)}
                                aria-label={`Page ${element}`}
                                aria-current={element === page ? "page" : undefined}
                                className={`${boutonClassName} ${element === page ? actifClassName : inactifClassName}`}
                            >
                                {element}
                            </button>
                        ) : (
                            <span aria-hidden="true" className="px-1 text-slate-500">…</span>
                        )}
                    </li>
                ))}
            </ul>

            <button
                type="button"
                onClick={() => onChange(page + 1)}
                disabled={page === totalPages}
                aria-label="Page suivante"
                className={`${boutonClassName} ${inactifClassName}`}
            >
                <span className="hidden md:inline">Suivant</span>
                <HiChevronRight aria-hidden="true" className="h-5 w-5" />
            </button>
        </nav>
    );
}
