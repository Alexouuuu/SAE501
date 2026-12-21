import { LIEU_PAR_DEFAUT } from "../evenements";
import ActionsInscription from "./ActionsInscription";
import EtatInscription from "./EtatInscription";

function dateEnTete(jpo) {
  if (!jpo?.date) return "\u00a0";
  return new Date(`${jpo.date}T12:00:00`)
    .toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
    .toUpperCase();
}

// Bandeau bleu en haut de la page :
// titre, puis lieu - date avec l'état des inscriptions à droite,
// puis le choix de la JPO et les boutons (« S'inscrire à la JPO », « Voir mes inscriptions »).
export default function EnTetePlanning({ jpos, jpo, onChoisirJpo, activites, inscriptions, inscriptionJpo, onInscrireJpo }) {
  return (
    <header className="bg-[#212684] text-white">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Programme de la JPO</h1>

        {/* Lieu - date, et à droite la pastille « Vous êtes inscrit à ... » (passe dessous si la place manque) */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <p className="flex flex-wrap gap-x-3 leading-7">
            <span className="text-blue-50">{jpo?.lieu || LIEU_PAR_DEFAUT}</span>
            <span aria-hidden="true" className="text-blue-100/60">-</span>
            <span className="text-blue-100">{dateEnTete(jpo)}</span>
          </p>
          <EtatInscription activites={activites} inscriptions={inscriptions} />
        </div>

        {/* Choix de la JPO, puis les boutons après un espace */}
        <div className="mt-6 flex flex-wrap items-start gap-x-8 gap-y-4">
          {/* Menu déroulant seulement s'il y a plusieurs JPO */}
          {jpos.length > 1 && (
            <select
              value={jpo?.idJpo ?? ""}
              onChange={(e) => onChoisirJpo(Number(e.target.value))}
              className="min-h-11 cursor-pointer rounded-md border border-white/40 bg-white px-4 font-semibold text-[#212684]"
              aria-label="Choisir une JPO"
            >
              {jpos.map((item) => (
                <option key={item.idJpo} value={item.idJpo}>
                  {item.titre}
                </option>
              ))}
            </select>
          )}

          <ActionsInscription jpo={jpo} inscriptionJpo={inscriptionJpo} onInscrireJpo={onInscrireJpo} />
        </div>
      </div>
    </header>
  );
}
