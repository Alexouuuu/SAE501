import { BOUTON_TABLEAU, COULEURS_BOUTON } from "../composantsAdmin/boutonsTableau";

// Bouton de la gestion des JPO : même forme et mêmes couleurs que les boutons des tableaux admin
const VARIANTES = {
  // Action principale (créer, enregistrer) : bleu foncé plein
  principal:
    "border-[#212684] bg-[#212684] text-white enabled:hover:border-[#191d65] enabled:hover:bg-[#191d65] focus-visible:outline-[#212684]",
  secondaire: COULEURS_BOUTON.bleu,
  succes: COULEURS_BOUTON.vert,
  danger: COULEURS_BOUTON.rouge,
  neutre: COULEURS_BOUTON.gris,
};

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
