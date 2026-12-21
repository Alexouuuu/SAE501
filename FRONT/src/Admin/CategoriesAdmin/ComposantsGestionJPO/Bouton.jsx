const BASE =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold " +
  "transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const VARIANTES = {
  principal: "border-[#212684] bg-[#212684] text-white enabled:hover:bg-[#191d65]",
  secondaire:
    "border-mmi-bleu/20 bg-mmi-bleu/5 text-mmi-bleu enabled:hover:border-mmi-bleu enabled:hover:bg-mmi-bleu enabled:hover:text-white",
  succes:
    "border-mmi-vert/30 bg-mmi-vert/10 text-mmi-vert enabled:hover:border-mmi-vert enabled:hover:bg-mmi-vert enabled:hover:text-white",
  danger:
    "border-red-200 bg-red-50 text-red-700 enabled:hover:border-red-700 enabled:hover:bg-red-700 enabled:hover:text-white",
  neutre: "border-slate-300 bg-white text-slate-700 enabled:hover:bg-slate-50",
};

export default function Bouton({ variante = "secondaire", Icone, type = "button", className = "", children, ...props }) {
  return (
    <button type={type} className={`${BASE} ${VARIANTES[variante]} ${className}`.trim()} {...props}>
      {Icone && <Icone aria-hidden="true" />}
      {children}
    </button>
  );
}
