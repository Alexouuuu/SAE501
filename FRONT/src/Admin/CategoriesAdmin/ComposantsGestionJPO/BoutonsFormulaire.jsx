// Boutons « Créer / Enregistrer » et « Annuler » en bas des formulaires JPO et activité.
export default function BoutonsFormulaire({ edition, envoi, onAnnuler, className = "" }) {
  return (
    <div className={`flex gap-3 ${className}`.trim()}>
      <button
        type="submit"
        disabled={envoi}
        className="cursor-pointer disabled:cursor-not-allowed rounded-lg bg-[#212684] px-5 py-2.5 font-semibold text-white disabled:opacity-60"
      >
        {edition ? "Enregistrer" : "Créer"}
      </button>
      <button
        type="button"
        onClick={onAnnuler}
        className="cursor-pointer rounded-lg border border-slate-300 px-5 py-2.5"
      >
        Annuler
      </button>
    </div>
  );
}
