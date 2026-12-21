import { LIEU_PAR_DEFAUT } from "../evenements";
import EtatInscription from "./EtatInscription";


function dateEnTete(jpo) {
  if (!jpo?.date) return "\u00a0";
  return new Date(`${jpo.date}T12:00:00`)
    .toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
    .toUpperCase();
}

// Bandeau bleu en haut de la page : titre, choix de la JPO, lieu, date et état des inscriptions.
export default function EnTetePlanning({ jpos, jpo, onChoisirJpo, activites, inscriptions }) {
  return (
    <header className="bg-[#212684] text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 sm:py-14 md:grid-cols-[1fr_auto] md:items-center">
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

          <p className="mt-4 leading-7 text-blue-50">{jpo?.lieu || LIEU_PAR_DEFAUT}</p>
          <p className="leading-7 text-blue-100">{dateEnTete(jpo)}</p>
        </div>
        <EtatInscription activites={activites} inscriptions={inscriptions} />
      </div>
    </header>
  );
}
