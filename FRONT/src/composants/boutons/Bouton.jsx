// Styles communs des boutons de l'admin (tableaux, gestion des JPO)
export const BOUTON_TABLEAU =
  "inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

// Forme carrée, icône seule (même hauteur que BOUTON_TABLEAU)
export const BOUTON_ICONE =
  "inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

// Couleurs : fond clair au repos, rempli de la couleur au survol
export const COULEURS_BOUTON = {
  bleu: "border-mmi-bleu/20 bg-mmi-bleu/5 text-mmi-bleu enabled:hover:border-mmi-bleu enabled:hover:bg-mmi-bleu enabled:hover:text-white focus-visible:outline-mmi-bleu",
  vert: "border-mmi-vert/30 bg-mmi-vert/10 text-mmi-vert enabled:hover:border-mmi-vert enabled:hover:bg-mmi-vert enabled:hover:text-white focus-visible:outline-mmi-vert",
  gris: "border-slate-300 bg-slate-50 text-slate-700 enabled:hover:border-slate-700 enabled:hover:bg-slate-700 enabled:hover:text-white focus-visible:outline-slate-700",
  rouge: "border-red-200 bg-red-50 text-red-700 enabled:hover:border-red-700 enabled:hover:bg-red-700 enabled:hover:text-white focus-visible:outline-red-700",
};

// Variantes de couleur, reprises des boutons des tableaux admin
const VARIANTES = {
  // Action principale (créer, enregistrer) : bleu foncé plein
  principal:
    "border-[#212684] bg-[#212684] text-white enabled:hover:border-[#191d65] enabled:hover:bg-[#191d65] focus-visible:outline-[#212684]",
  // Action principale d'inscription : vert plein, vert clair au survol
  principalVert:
    "border-mmi-vert bg-mmi-vert text-white enabled:hover:border-mmi-vert-clair enabled:hover:bg-mmi-vert-clair focus-visible:outline-mmi-vert",
  secondaire: COULEURS_BOUTON.bleu,
  succes: COULEURS_BOUTON.vert,
  danger: COULEURS_BOUTON.rouge,
  neutre: COULEURS_BOUTON.gris,
};

// Bouton commun : icône facultative + texte, couleur selon la variante
export default function Bouton({ variante = "secondaire", Icone, type = "button", className = "", children, ...props }) {
  return (
    <button
      type={type}
      className={`${BOUTON_TABLEAU} justify-center ${VARIANTES[variante]} ${className}`.trim()}
      {...props}
    >
      {Icone && <Icone aria-hidden="true" />}
      {children}
    </button>
  );
}
