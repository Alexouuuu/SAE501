// Modal de confirmation, à utiliser via useConfirmation().

import Modal from "./Modal";

const BOUTON =
    "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2";
const ANNULER = `${BOUTON} border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-[#3c3792]`;
// danger : rouge pour les actions destructives
const CONFIRMER = {
    danger: `${BOUTON} border-red-700 bg-red-700 text-white hover:border-red-800 hover:bg-red-800 focus-visible:outline-red-700`,
    normal: `${BOUTON} border-[#212684] bg-[#212684] text-white hover:bg-[#191d65] focus-visible:outline-[#212684]`,
};

export default function ModalConfirmation({
    ouvert,
    titre = "Confirmation",
    message,
    libelleConfirmer = "Confirmer",
    libelleAnnuler = "Annuler",
    danger = true,
    onConfirmer,
    onAnnuler,
}) {
    return (
        <Modal
            ouvert={ouvert}
            titre={titre}
            onFermer={onAnnuler}
            actions={
                <>
                    {/* Focus sur Annuler pour éviter une confirmation par erreur */}
                    <button type="button" autoFocus onClick={onAnnuler} className={ANNULER}>
                        {libelleAnnuler}
                    </button>
                    <button type="button" onClick={onConfirmer} className={danger ? CONFIRMER.danger : CONFIRMER.normal}>
                        {libelleConfirmer}
                    </button>
                </>
            }
        >
            {message}
        </Modal>
    );
}
