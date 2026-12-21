import { useEffect, useId, useRef } from "react";

export const boutonPrincipal = "cursor-pointer rounded-md bg-[#212684] px-5 py-2.5 font-semibold text-white transition hover:bg-[#3c3792] focus:outline-none focus:ring-2 focus:ring-[#212684] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";
export const boutonSecondaire = "cursor-pointer rounded-md border border-[#212684] bg-white px-5 py-2.5 font-semibold text-[#212684] transition hover:bg-[#212684]/5 focus:outline-none focus:ring-2 focus:ring-[#212684] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

// message de succès/erreur
export function Alerte({ type, children }) {
    const erreur = type === "erreur";
    return (
        <p
            role={erreur ? "alert" : "status"}
            className={`rounded-md border p-4 text-sm leading-6 ${erreur
                ? "border-red-700/40 bg-red-50 text-red-800"
                : "border-[#92c56e] bg-[#92c56e]/15 text-gray-900"
                }`}
        >
            {children}
        </p>
    );
}

// label/valeur en lecture
export function Info({ label, valeur }) {
    return (
        <div>
            <dt className="text-sm font-medium text-gray-600">{label}</dt>
            <dd className="mt-1 break-words text-gray-900">
                {valeur || <span className="text-gray-500">Non renseigné</span>}
            </dd>
        </div>
    );
}

// annuler/enregistrer en bas d'un formulaire (bouton principal tout à droite)
export function Actions({ envoi, onAnnuler }) {
    return (
        <div className="flex flex-wrap justify-end gap-3">
            <button type="button" onClick={onAnnuler} disabled={envoi} className={boutonSecondaire}>
                Annuler
            </button>
            <button type="submit" disabled={envoi} className={boutonPrincipal}>
                {envoi ? "Enregistrement…" : "Enregistrer"}
            </button>
        </div>
    );
}

// carte d'une section (edition vient de useEdition())
export default function Carte({ titre, edition, libelleBouton = "Modifier", desactive = false, children }) {
    const titreId = useId();
    const boutonRef = useRef(null); // bouton « Modifier »
    const etaitEnEdition = useRef(false);

    // Accessibilité : quand le formulaire se ferme (Annuler ou Enregistrer),
    // le focus revient sur le bouton « Modifier » au lieu de se perdre dans la page.
    useEffect(() => {
        if (edition.enEdition) {
            etaitEnEdition.current = true;
        } else if (etaitEnEdition.current) {
            etaitEnEdition.current = false;
            boutonRef.current?.focus();
        }
    }, [edition.enEdition]);

    return (
        <section aria-labelledby={titreId} className="rounded-xl border border-slate-200 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 id={titreId} className="text-lg font-semibold text-gray-900">
                    {titre}
                </h3>
                {!edition.enEdition && (
                    <button
                        ref={boutonRef}
                        type="button"
                        onClick={edition.ouvrir}
                        disabled={desactive}
                        className={boutonSecondaire}
                    >
                        {libelleBouton}
                        <span className="sr-only"> : {titre}</span>
                    </button>
                )}
            </div>
            {edition.retour && (
                <div className="mt-4">
                    <Alerte type="succes">{edition.retour}</Alerte>
                </div>
            )}
            <div className="mt-5">{children}</div>
        </section>
    );
}