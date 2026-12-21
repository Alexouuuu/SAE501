// Carrousel d'images : une image à la fois, boutons précédent / suivant, points pour aller à une image,
// et mode zoom (clic sur la photo ou sur la loupe) qui l'affiche en plein écran.
// Style inspiré de masonry.jsx (boutons ronds, fond sombre du zoom, même courbe d'animation), sans titre sur les images.
// <Carrousel images={["/a.webp", "/b.webp"]} alt="Vibecoding" imageDeSecours={placeholder} />
// zoom={false} pour désactiver le mode zoom.

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HiChevronLeft, HiChevronRight, HiMagnifyingGlassPlus, HiXMark } from 'react-icons/hi2';

// Même courbe que les animations de masonry.jsx
const EASE = 'cubic-bezier(0.2, 0.9, 0.2, 1)';
// Distance minimale (en px) pour qu'un glissement du doigt change d'image
const SEUIL_GLISSEMENT = 50;

// Boutons ronds sur la photo (fond sombre translucide pour rester lisibles sur n'importe quelle image)
const BOUTON =
  'absolute grid h-11 w-11 cursor-pointer place-items-center rounded-full border-0 bg-black/40 p-0 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.15)] backdrop-blur-sm transition-colors hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
// Boutons ronds du zoom (mêmes que la visionneuse de masonry.jsx)
const BOUTON_ZOOM =
  'absolute grid h-11 w-11 cursor-pointer place-items-center rounded-full border-0 bg-white/8 p-0 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] transition-colors hover:bg-white/16 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

const mouvementReduit = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export default function Carrousel({ images, alt = '', imageDeSecours, zoom = true, className = '' }) {
  const [index, setIndex] = useState(0); // image affichée (la même dans le carrousel et dans le zoom)
  const [zoomOuvert, setZoomOuvert] = useState(false);
  const debutGlissement = useRef(null); // position x du doigt / de la souris au début d'un glissement
  const aGlisse = useRef(false); // vrai juste après un glissement : le clic qui suit n'ouvre pas le zoom
  const boiteRef = useRef(null); // fenêtre du zoom
  const focusAvantZoom = useRef(null); // élément à refocaliser en fermant le zoom
  const total = images.length;

  // Va à l'image demandée ; boucle : après la dernière on revient à la première (et inversement)
  function aller(position) {
    setIndex((position + total) % total);
  }

  // Image introuvable : on affiche l'image de secours
  function remplacerImage(event) {
    if (imageDeSecours && !event.currentTarget.src.endsWith(imageDeSecours)) {
      event.currentTarget.src = imageDeSecours;
    }
  }

  // Flèches du clavier quand le focus est dans le carrousel
  function clavier(event) {
    if (event.key === 'ArrowLeft') aller(index - 1);
    else if (event.key === 'ArrowRight') aller(index + 1);
  }

  // Glissement (doigt ou souris) : vers la gauche = image suivante, vers la droite = précédente
  function finGlissement(event) {
    if (debutGlissement.current === null) return;
    const ecart = event.clientX - debutGlissement.current;
    debutGlissement.current = null;
    aGlisse.current = Math.abs(ecart) >= SEUIL_GLISSEMENT;
    if (aGlisse.current) aller(index + (ecart < 0 ? 1 : -1));
  }

  /* ----- Mode zoom ----- */

  function ouvrirZoom() {
    if (aGlisse.current) {
      aGlisse.current = false; // c'était un glissement, pas un clic
      return;
    }
    focusAvantZoom.current = document.activeElement;
    setZoomOuvert(true);
  }

  function fermerZoom() {
    setZoomOuvert(false);
  }

  // Clavier dans le zoom : Échap ferme, flèches pour naviguer.
  // stopPropagation : sinon les flèches remonteraient aussi jusqu'au carrousel (le portail reste dans son arbre React).
  function clavierZoom(event) {
    event.stopPropagation();
    if (event.key === 'Escape') fermerZoom();
    else if (event.key === 'ArrowLeft') aller(index - 1);
    else if (event.key === 'ArrowRight') aller(index + 1);
  }

  // Ouverture du zoom : bloque le défilement de la page, met le focus sur « Fermer », petite animation d'entrée.
  // Fermeture : rend le défilement et remet le focus là où il était.
  useEffect(() => {
    if (!zoomOuvert) return undefined;
    const boite = boiteRef.current;
    const ancienOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    boite?.querySelector('[data-fermer]')?.focus({ preventScroll: true });
    if (boite && !mouvementReduit()) {
      boite.querySelector('[data-fond]')?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease' });
      boite
        .querySelector('[data-image]')
        ?.animate([{ opacity: 0, transform: 'scale(0.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
    }
    const aRefocaliser = focusAvantZoom.current;
    return () => {
      document.documentElement.style.overflow = ancienOverflow;
      aRefocaliser?.focus?.({ preventScroll: true });
    };
  }, [zoomOuvert]);

  if (total === 0) return null;

  return (
    <div
      className={`relative overflow-hidden ${className}`.trim()}
      role="region"
      aria-roledescription="carrousel"
      aria-label={alt ? `Photos : ${alt}` : 'Photos'}
      onKeyDown={clavier}
    >
      {/* Bande de toutes les images, décalée pour montrer l'image courante */}
      <div
        className="flex touch-pan-y motion-safe:transition-transform motion-safe:duration-500"
        style={{ transform: `translateX(-${index * 100}%)`, transitionTimingFunction: EASE }}
        onPointerDown={(event) => (debutGlissement.current = event.clientX)}
        onPointerUp={finGlissement}
        onPointerCancel={() => (debutGlissement.current = null)}
      >
        {images.map((image, position) => {
          const photo = (
            <img
              src={image}
              onError={remplacerImage}
              alt={total > 1 ? `${alt}, photo ${position + 1} sur ${total}` : alt}
              draggable={false}
              className="aspect-video w-full select-none bg-gray-100 object-cover"
            />
          );
          return (
            <div
              key={`${position}-${image}`}
              className="w-full shrink-0"
              role="group"
              aria-roledescription="diapositive"
              aria-label={`${position + 1} sur ${total}`}
              aria-hidden={position !== index}
            >
              {/* Avec le zoom : la photo est cliquable (curseur loupe) */}
              {zoom ? (
                <button
                  type="button"
                  onClick={ouvrirZoom}
                  tabIndex={-1} // le bouton loupe sert déjà au clavier
                  className="block w-full cursor-zoom-in"
                >
                  {photo}
                </button>
              ) : (
                photo
              )}
            </div>
          );
        })}
      </div>

      {/* Bouton loupe en haut à droite : ouvre le zoom */}
      {zoom && (
        <button type="button" className={`${BOUTON} right-3 top-3`} aria-label="Agrandir la photo" onClick={ouvrirZoom}>
          <HiMagnifyingGlassPlus size={20} aria-hidden="true" />
        </button>
      )}

      {/* Navigation : seulement s'il y a plusieurs images */}
      {total > 1 && (
        <>
          <button
            type="button"
            className={`${BOUTON} left-3 top-[calc(50%-22px)]`}
            aria-label="Photo précédente"
            onClick={() => aller(index - 1)}
          >
            <HiChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${BOUTON} right-3 top-[calc(50%-22px)]`}
            aria-label="Photo suivante"
            onClick={() => aller(index + 1)}
          >
            <HiChevronRight size={20} aria-hidden="true" />
          </button>

          {/* Points en bas : un par image, le point allongé = image affichée */}
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/40 px-3 py-2 backdrop-blur-sm">
            {images.map((image, position) => (
              <button
                key={`point-${position}-${image}`}
                type="button"
                onClick={() => aller(position)}
                aria-label={`Voir la photo ${position + 1} sur ${total}`}
                aria-current={position === index ? 'true' : undefined}
                className={`h-2.5 cursor-pointer rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  position === index ? 'w-6 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}

      {/* Zoom : la photo en plein écran, par-dessus toute la page (portail dans <body>) */}
      {zoomOuvert &&
        createPortal(
          <div
            ref={boiteRef}
            className="fixed inset-0 z-1000"
            role="dialog"
            aria-modal="true"
            aria-label={alt ? `${alt}, photo ${index + 1} sur ${total}` : `Photo ${index + 1} sur ${total}`}
            onKeyDown={clavierZoom}
          >
            {/* Fond sombre : un clic dessus ferme le zoom */}
            <div data-fond="" className="absolute inset-0 cursor-zoom-out bg-[rgba(9,9,11,0.9)]" onClick={fermerZoom} />

            {/* Photo entière (object-contain), centrée ; un clic dessus ferme aussi le zoom */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 py-20 sm:px-18">
              <img
                key={index} // relance le chargement proprement en changeant de photo
                data-image=""
                src={images[index]}
                onError={remplacerImage}
                alt={total > 1 ? `${alt}, photo ${index + 1} sur ${total}` : alt}
                draggable={false}
                onClick={fermerZoom}
                className="pointer-events-auto max-h-full max-w-full cursor-zoom-out select-none rounded-md object-contain"
              />
            </div>

            <button type="button" data-fermer="" className={`${BOUTON_ZOOM} right-4 top-4`} aria-label="Fermer" onClick={fermerZoom}>
              <HiXMark size={20} aria-hidden="true" />
            </button>

            {total > 1 && (
              <>
                <button
                  type="button"
                  className={`${BOUTON_ZOOM} left-4 top-[calc(50%-22px)]`}
                  aria-label="Photo précédente"
                  onClick={() => aller(index - 1)}
                >
                  <HiChevronLeft size={20} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={`${BOUTON_ZOOM} right-4 top-[calc(50%-22px)]`}
                  aria-label="Photo suivante"
                  onClick={() => aller(index + 1)}
                >
                  <HiChevronRight size={20} aria-hidden="true" />
                </button>

                {/* Compteur en bas : « 3 / 10 » */}
                <p className="pointer-events-none absolute bottom-6 left-0 right-0 text-center text-sm text-white/80">
                  {index + 1} / {total}
                </p>
              </>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
