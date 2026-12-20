import { useState } from "react";
import BoutonsFormulaire from "./BoutonsFormulaire";
import Champ from "./Champ";
import { JPO_VIDE, remplir } from "./outilsJpo";

// Formulaire de création (jpo = null) ou de modification d'une JPO.
export default function FormulaireJpo({ jpo, envoi, onEnregistrer, onFermer }) {
  const [valeurs, setValeurs] = useState(() => (jpo ? remplir(JPO_VIDE, jpo) : JPO_VIDE));

  // Met à jour un champ : onChange={maj("titre")}
  const maj = (cle) => (e) => setValeurs((v) => ({ ...v, [cle]: e.target.value }));

  function soumettre(e) {
    e.preventDefault();
    onEnregistrer({
      titre: valeurs.titre,
      date: valeurs.date,
      heureDebut: valeurs.heureDebut || null,
      heureFin: valeurs.heureFin || null,
      lieu: valeurs.lieu || null,
    });
  }

  return (
    <form
      onSubmit={soumettre}
      className="mt-5 rounded-xl border border-[#212684]/20 bg-[#212684]/5 p-5"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold">{jpo ? "Modifier la JPO" : "Créer une JPO"}</h3>
        <button
          type="button"
          onClick={onFermer}
          className="cursor-pointer text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          Fermer
        </button>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Champ label="Nom" className="sm:col-span-2 lg:col-span-2" required value={valeurs.titre} onChange={maj("titre")} />
        <Champ label="Date" type="date" required value={valeurs.date} onChange={maj("date")} />
        <Champ label="Lieu" value={valeurs.lieu} onChange={maj("lieu")} />
        <Champ label="Début" type="time" value={valeurs.heureDebut} onChange={maj("heureDebut")} />
        <Champ label="Fin" type="time" value={valeurs.heureFin} onChange={maj("heureFin")} />
      </div>
      <BoutonsFormulaire className="mt-4" edition={jpo} envoi={envoi} onAnnuler={onFermer} />
    </form>
  );
}
