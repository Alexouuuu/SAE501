import { formaterHeure } from "../logique/evenements";
import ActivitePlanning from "./ActivitePlanning";

// Un créneau horaire du programme (ex. « 9 h - 10 h ») et ses activités
export default function CreneauPlanning({ creneau, inscriptions, inscriptionJpo, onInscrire, onAnnuler }) {
  const nombre = creneau.evenements.length;

  return (
    <section
      aria-labelledby={`creneau-${creneau.cle}`}
      className={
        "grid gap-5 border-t-2 border-[#212684] py-8 " +
        "first:border-t-0 first:pt-0 last:pb-0 " +
        "lg:grid-cols-[16rem_1fr] lg:gap-10"
      }
    >
      <div>
        <h2 id={`creneau-${creneau.cle}`} className="text-2xl font-extrabold tracking-tight text-[#212684] sm:text-3xl">
          {formaterHeure(creneau.debut)} - {formaterHeure(creneau.fin)}
        </h2>
        <p className="mt-1 text-gray-600">
          {nombre} {nombre === 1 ? "activité" : "activités"}
        </p>
      </div>

      <ul className="grid gap-4">
        {creneau.evenements.map((evenement) => (
          <ActivitePlanning
            key={evenement.idEvenement}
            evenement={evenement}
            inscription={inscriptions?.find((item) => item.idEvenement === evenement.idEvenement)}
            inscriptionJpo={inscriptionJpo}
            onInscrire={onInscrire}
            onAnnuler={onAnnuler}
          />
        ))}
      </ul>
    </section>
  );
}
