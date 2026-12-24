import { useEffect, useRef, useState } from "react";
import { FaEllipsisVertical } from "react-icons/fa6";

// Menu compact à trois points pour les actions sur une ligne ou une carte.
export default function MenuActions({
    actions,
    label = "Actions",
}) {
    const [ouvert, setOuvert] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        if (!ouvert) return;

        function fermerAuClicExterieur(event) {
            if (!menuRef.current?.contains(event.target)) {
                setOuvert(false);
            }
        }

        function fermerAvecEchap(event) {
            if (event.key === "Escape") setOuvert(false);
        }

        document.addEventListener("mousedown", fermerAuClicExterieur);
        document.addEventListener("keydown", fermerAvecEchap);

        return () => {
            document.removeEventListener("mousedown", fermerAuClicExterieur);
            document.removeEventListener("keydown", fermerAvecEchap);
        };
    }, [ouvert]);

    if (actions.length === 0) return null;

    return (
        <div ref={menuRef} className="relative shrink-0">
            <button
                type="button"
                aria-label={label}
                aria-expanded={ouvert}
                onClick={() => setOuvert((valeur) => !valeur)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:border-mmi-bleu hover:bg-mmi-bleu/5 hover:text-mmi-bleu focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mmi-bleu"
            >
                <FaEllipsisVertical aria-hidden="true" className="h-4 w-4" />
            </button>

            {ouvert && (
                <div className="absolute right-0 z-20 mt-2 min-w-40 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                    {actions.map(({ label: actionLabel, onClick, danger = false }) => (
                        <button
                            key={actionLabel}
                            type="button"
                            onClick={() => {
                                setOuvert(false);
                                onClick();
                            }}
                            className={
                                "w-full cursor-pointer px-4 py-2 text-left text-sm font-semibold " +
                                (danger
                                    ? "text-red-700 hover:bg-red-50"
                                    : "text-slate-700 hover:bg-mmi-bleu/5")
                            }
                        >
                            {actionLabel}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
