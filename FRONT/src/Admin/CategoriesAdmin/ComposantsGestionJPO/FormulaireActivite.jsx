// témi kergastel
import { useState } from "react";
import BoutonsFormulaire from "./BoutonsFormulaire";
import Champ from "./Champ";
import ImagesActivite from "./ImagesActivite";
import { EVENEMENT_VIDE, heureNormalisee, remplir } from "./outilsJpo";
import useRetourEnHaut from "../composantsAdmin/useRetourEnHaut";

// Valeurs de départ du formulaire
function valeursInitiales(activite, jpo) {
  if (activite) {
    return {
      ...remplir(EVENEMENT_VIDE, activite),
      debut: heureNormalisee(activite.debut),
      fin: heureNormalisee(activite.fin),
    };
  }

  // Nouvelle activité : préremplie avec les horaires de la JPO.
  return {
    ...EVENEMENT_VIDE,
    debut: jpo.heureDebut?.slice(0, 5) || "09:00",
    fin: jpo.heureFin?.slice(0, 5) || "10:00",
  };
}

// Formulaire de création (activite = null) ou de modification d'une activité de la JPO.
export default function FormulaireActivite({ activite, jpo, envoi, onEnregistrer, onFermer }) {
  const formRef = useRetourEnHaut();
  const [valeurs, setValeurs] = useState(() => valeursInitiales(activite, jpo));
  // Images déjà enregistrées (ids) et nouvelles photos choisies (pas encore envoyées)
  const [idsImages, setIdsImages] = useState(() => activite?.idsIMG ?? []);
  const [photos, setPhotos] = useState([]);

  // Met à jour un champ : onChange={maj("titre")}
  const maj = (cle) => (e) => setValeurs((v) => ({ ...v, [cle]: e.target.value }));

  function soumettre(e) {
    e.preventDefault();
    onEnregistrer(valeurs, { idsImages, photos: photos.map((photo) => photo.fichier) });
  }

  return (
    <form
      ref={formRef}
      onSubmit={soumettre}
      className="mt-4 grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2"
    >
      <h5 className="text-base font-bold sm:col-span-2">
        {activite ? "Modifier l’activité" : "Nouvelle activité"}
      </h5>

      <Champ
        label="Date de la JPO"
        className="sm:col-span-2"
        type="date"
        value={jpo.date}
        readOnly
        aria-readonly="true"
        title="Cette date est automatiquement celle de la JPO sélectionnée"
      />
      <Champ label="Nom" required value={valeurs.titre} onChange={maj("titre")} />
      <Champ label="Type" required value={valeurs.type} onChange={maj("type")} />
      <Champ label="Début" type="time" required value={valeurs.debut} onChange={maj("debut")} />
      <Champ label="Fin" type="time" required value={valeurs.fin} onChange={maj("fin")} />
      <Champ label="Lieu / salle" required value={valeurs.salle} onChange={maj("salle")} />
      <Champ label="Capacité" type="number" min="0" value={valeurs.capaciteMax} onChange={maj("capaciteMax")} />
      <Champ
        label="Description"
        className="sm:col-span-2"
        textarea
        rows="3"
        value={valeurs.description}
        onChange={maj("description")}
      />

      <ImagesActivite
        className="sm:col-span-2"
        idsImages={idsImages}
        photos={photos}
        onChangerIds={setIdsImages}
        onChangerPhotos={setPhotos}
      />

      <BoutonsFormulaire className="sm:col-span-2" edition={activite} envoi={envoi} onAnnuler={onFermer} />
    </form>
  );
}
