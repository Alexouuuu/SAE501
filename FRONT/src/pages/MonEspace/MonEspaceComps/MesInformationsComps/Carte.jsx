import { useEffect, useId, useRef } from "react";
import Bouton from "../../../../composants/boutons/Bouton";

// Message de succès ou d'erreur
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

// Libellé / valeur en lecture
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

// Annuler / Enregistrer en bas d'un formulaire (bouton principal à droite)
export function Actions({ envoi, onAnnuler }) {
    return (
        <div className="flex flex-wrap justify-end gap-3">
            <Bouton variante="neutre" onClick={onAnnuler} disabled={envoi}>
                Annuler
            </Bouton>
            <Bouton variante="principal" type="submit" disabled={envoi}>
                {envoi ? "Enregistrement…" : "Enregistrer"}
            </Bouton>
        </div>
    );
}

// Carte d'une partie de « Mes informations » (edition : voir useEdition)
export default function Carte({ titre, edition, libelleBouton = "Modifier", varianteBouton = "secondaire", desactive = false, children }) {
    const titreId = useId();
    const boutonRef = useRef(null); // bouton « Modifier »
    const etaitEnEdition = useRef(false);

    // Accessibilité : à la fermeture du formulaire, le focus revient sur « Modifier »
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
                    <Bouton
                        ref={boutonRef}
                        variante={varianteBouton}
                        onClick={edition.ouvrir}
                        disabled={desactive}
                    >
                        {libelleBouton}
                        <span className="sr-only"> : {titre}</span>
                    </Bouton>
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