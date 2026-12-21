// Modal simple basé sur <dialog> : se ferme avec Échap ou un clic sur le fond.
// <Modal ouvert={ouvert} titre="Titre" onFermer={fermer} actions={<button>OK</button>}>Contenu</Modal>

import { useEffect, useId, useRef } from "react";
import { HiXMark } from "react-icons/hi2";

export default function Modal({ ouvert, titre, onFermer, actions, children, className = "" }) {
    const dialogRef = useRef(null);
    const idTitre = useId();

    // Synchronise le <dialog> avec « ouvert »
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (ouvert && !dialog.open) dialog.showModal();
        else if (!ouvert && dialog.open) dialog.close();
    }, [ouvert]);

    // Échap : on passe par onFermer pour garder l'état React à jour
    function annulerNatif(event) {
        event.preventDefault();
        onFermer?.();
    }

    // Clic sur le fond (hors du cadre blanc)
    function clicFond(event) {
        if (event.target === dialogRef.current) onFermer?.();
    }

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titre ? idTitre : undefined}
            onCancel={annulerNatif}
            onClick={clicFond}
            className={`m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-[rgba(9,9,11,0.6)] open:opacity-100 open:scale-100 opacity-0 scale-95 transition-[opacity,scale] duration-200 starting:open:opacity-0 starting:open:scale-95 motion-reduce:transition-none ${className}`.trim()}
        >
            {/* Contenu rendu seulement à l'ouverture, pour repartir à zéro à chaque fois */}
            {ouvert && (
                <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                        {titre && (
                            <h2 id={idTitre} className="text-lg font-bold text-[#212684]">
                                {titre}
                            </h2>
                        )}
                        <button
                            type="button"
                            onClick={onFermer}
                            aria-label="Fermer"
                            className="-mr-2 -mt-2 ml-auto grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#3c3792]"
                        >
                            <HiXMark size={20} aria-hidden="true" />
                        </button>
                    </div>

                    <div className="mt-3 leading-7 text-slate-700">{children}</div>

                    {actions && <div className="mt-6 flex flex-wrap justify-end gap-3">{actions}</div>}
                </div>
            )}
        </dialog>
    );
}
