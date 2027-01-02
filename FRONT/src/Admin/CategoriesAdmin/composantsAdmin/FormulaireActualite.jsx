import { useState } from "react";
import { imagesApi } from "../../../services/api";
import Bouton from "../../../composants/boutons/Bouton";
import TexteMarkdown from "../../../composants/miseEnPage/texteMarkdown";
import Champ from "../ComposantsGestionJPO/Champ";
import AideMarkdown from "./AideMarkdown";
import ImagesActualite from "./ImagesActualite";
import useRetourEnHaut from "./useRetourEnHaut";

// Formulaire d'ajout ou de modification d'une actualité
export default function FormulaireActualite({ actu, occupe, onEnregistrer, onFermer }) {
    const formRef = useRetourEnHaut();
    const [titre, setTitre] = useState(actu?.titre ?? "");
    const [contenu, setContenu] = useState(actu?.contenu ?? "");
    const [images, setImages] = useState(
        actu?.idsIMG.map((id) => ({ id, url: imagesApi.fichier(id) })) ?? []
    );

    function soumettre(event) {
        event.preventDefault();
        onEnregistrer({ titre, contenu, images });
    }

    return (
        <form ref={formRef} onSubmit={soumettre} className="mt-6 space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
            <h3 className="text-lg font-semibold text-slate-900">
                {actu ? "Modifier une actualité" : "Ajouter une actualité"}
            </h3>

            <Champ className="block" label="Titre" value={titre} onChange={(e) => setTitre(e.target.value)} required maxLength={255} />
            <Champ className="block" label="Texte" textarea rows={10} value={contenu} onChange={(e) => setContenu(e.target.value)} required />
            <AideMarkdown />

            <details className="rounded-lg border border-slate-200 bg-white px-4 py-3">
                <summary className="cursor-pointer text-sm font-semibold text-mmi-bleu">Aperçu du texte</summary>
                <div className="mt-3">
                    <TexteMarkdown>{contenu}</TexteMarkdown>
                </div>
            </details>

            <ImagesActualite images={images} onChange={setImages} />

            <div className="flex flex-wrap justify-end gap-3">
                <Bouton variante="neutre" onClick={onFermer}>Annuler</Bouton>
                <Bouton variante="principal" type="submit" disabled={occupe}>
                    {occupe ? "Enregistrement…" : "Enregistrer"}
                </Bouton>
            </div>
        </form>
    );
}