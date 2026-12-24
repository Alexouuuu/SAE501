import { BOUTON_TABLEAU, COULEURS_BOUTON } from "./boutonsTableau";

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
