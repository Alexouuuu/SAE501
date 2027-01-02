import { CHAMP } from "../logique/outilsJpo";

// Champ de formulaire avec son label (input, ou textarea si textarea = true).
export default function Champ({ label, className = "", textarea = false, ...props }) {
  const Balise = textarea ? "textarea" : "input";
  return (
    <label className={`text-sm font-medium ${className}`.trim()}>
      {label}
      <Balise className={CHAMP} {...props} />
    </label>
  );
}
