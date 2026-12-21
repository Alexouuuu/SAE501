import { FaTimes } from "react-icons/fa";
import { imagesApi } from "../../../services/api";
import { BOUTON_ICONE, COULEURS_BOUTON } from "../composantsAdmin/boutonsTableau";
import { CHAMP } from "./outilsJpo";

// Formats acceptés par le back (10 Mo maximum par image)
const FORMATS = "image/jpeg,image/png,image/gif,image/webp";

// Une miniature avec son bouton pour la retirer
function Miniature({ src, libelle, onRetirer }) {
  return (
    <li className="relative">
      <img src={src} alt="" className="aspect-4/3 w-full rounded-md border border-slate-200 bg-slate-100 object-cover" />
      <button
        type="button"
        onClick={onRetirer}
        title="Retirer"
        aria-label={libelle}
        className={`absolute right-1.5 top-1.5 ${BOUTON_ICONE} ${COULEURS_BOUTON.rouge}`}
      >
        <FaTimes aria-hidden="true" className="h-4 w-4" />
      </button>
    </li>
  );
}

// Images d'une activité dans le formulaire :
// idsImages = images déjà enregistrées (ids), photos = nouveaux fichiers choisis, pas encore envoyés
// ({ fichier, url } : url = aperçu local du fichier)
export default function ImagesActivite({ idsImages, photos, onChangerIds, onChangerPhotos, className = "" }) {
  // Ajoute les fichiers choisis à la liste (on peut en choisir plusieurs, en plusieurs fois)
  function ajouter(event) {
    const nouvelles = [...event.target.files].map((fichier) => ({
      fichier,
      url: URL.createObjectURL(fichier),
    }));
    onChangerPhotos([...photos, ...nouvelles]);
    event.target.value = ""; // permet de rechoisir le même fichier après l'avoir retiré
  }

  function retirerPhoto(photo) {
    URL.revokeObjectURL(photo.url); // libère l'aperçu
    onChangerPhotos(photos.filter((p) => p !== photo));
  }

  const total = idsImages.length + photos.length;

  return (
    <div className={`text-sm font-medium ${className}`.trim()}>
      <p>Images {total > 0 && <span className="font-normal text-slate-500">({total})</span>}</p>

      {total > 0 && (
        <ul className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {/* Images déjà enregistrées : retirées (et supprimées du serveur si plus utilisées) à l'enregistrement */}
          {idsImages.map((idImage, position) => (
            <Miniature
              key={idImage}
              src={imagesApi.fichier(idImage)}
              libelle={`Retirer l'image ${position + 1}`}
              onRetirer={() => onChangerIds(idsImages.filter((id) => id !== idImage))}
            />
          ))}
          {/* Nouvelles photos : envoyées au serveur à l'enregistrement */}
          {photos.map((photo) => (
            <Miniature
              key={photo.url}
              src={photo.url}
              libelle={`Retirer la photo ${photo.fichier.name}`}
              onRetirer={() => retirerPhoto(photo)}
            />
          ))}
        </ul>
      )}

      <label className="mt-3 block">
        <span className="sr-only">Ajouter des images</span>
        <input
          type="file"
          accept={FORMATS}
          multiple
          onChange={ajouter}
          className={`${CHAMP} cursor-pointer file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2`}
        />
      </label>
      <span className="mt-1 block text-xs font-normal text-slate-500">
        JPEG, PNG, GIF ou WebP, jusqu'à 10 Mo par image. La première image est affichée en grand sur la page de l'activité.
      </span>
    </div>
  );
}
