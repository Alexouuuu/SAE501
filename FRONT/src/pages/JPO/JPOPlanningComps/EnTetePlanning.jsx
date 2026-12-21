import { LIEU_PAR_DEFAUT } from "../evenements";
import ActionsInscription from "./ActionsInscription";
import EtatInscription from "./EtatInscription";


function dateEnTete(jpo) {
  if (!jpo?.date) return "\u00a0";
  return new Date(`${jpo.date}T12:00:00`)
    .toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
    .toUpperCase();
}

// Bandeau bleu en haut de la page.
// À gauche : titre, choix de la JPO, lieu et date, état des inscriptions.
// À droite : les boutons côte à côte, alignés sur le bas du bloc de gauche (empilés dessous sur mobile).
export default function EnTetePlanning({ jpos, jpo, onChoisirJpo, activites, inscriptions, inscriptionJpo, onInscrireJpo }) {
  return (
    <header className="bg-[#212684] text-white">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 sm:px-8 sm:py-14 md:grid-cols-[1fr_auto] md:items-end md:gap-10">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Programme de la JPO</h1>

          {/* Menu déroulant seulement s'il y a plusieurs JPO */}
          {jpos.length > 1 && (
            <select
              value={jpo?.idJpo ?? ""}
              onChange={(e) => onChoisirJpo(Number(e.target.value))}
              className="mt-5 rounded-md border border-white/40 bg-white px-4 py-2.5 font-semibold text-[#212684]"
              aria-label="Choisir une JPO"
            >
              {jpos.map((item) => (
                <option key={item.idJpo} value={item.idJpo}>
                  {item.titre} — {item.date}
                </option>
              ))}
            </select>
          )}

          {/* Lieu et date côte à côte (passent l'un sous l'autre si la place manque) */}
          <p className="mt-4 flex flex-wrap gap-x-3 leading-7">
            <span className="text-blue-50">{jpo?.lieu || LIEU_PAR_DEFAUT}</span>
            <span aria-hidden="true" className="text-blue-100/60">-</span>
            <span className="text-blue-100">{dateEnTete(jpo)}</span>
          </p>

          {/* « Vous n'êtes inscrit à aucune activité. » */}
          <EtatInscription activites={activites} inscriptions={inscriptions} />
        </div>

        <ActionsInscription jpo={jpo} inscriptionJpo={inscriptionJpo} onInscrireJpo={onInscrireJpo} />
      </div>
    </header>
  );
}
