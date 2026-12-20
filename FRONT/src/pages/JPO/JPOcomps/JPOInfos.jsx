import { Link } from "react-router-dom";
import { FaLocationArrow, FaLock } from "react-icons/fa";
import "../JPO.css";
import { useEffect, useState } from "react";
import { useAuth } from "../../../session/useAuth";
import { inscriptionsJpoApi, jposApi } from "../../../services/api";

export default function JPOInfos() {
  const { estConnecte } = useAuth();
  const [jpos, setJpos] = useState([]);
  const [inscriptions, setInscriptions] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;
    const charger = estConnecte
      ? Promise.all([jposApi.lister(), inscriptionsJpoApi.mesInscriptions()])
      : Promise.all([jposApi.lister(), Promise.resolve([])]);

    charger
      .then(([listeJpos, listeInscriptions]) => {
        if (!ignore) {
          // On affiche les JPO de la plus proche à la plus ancienne.
          setJpos(
            [...listeJpos].sort(
              (a, b) =>
                new Date(`${a.date}T12:00:00`) - new Date(`${b.date}T12:00:00`),
            ),
          );
          setInscriptions(
            listeInscriptions.filter(
              (item) => item.statutInscription !== "ANNULEE",
            ),
          );
        }
      })
      .catch((e) => {
        if (!ignore) setErreur(e.message);
      })
      .finally(() => {
        if (!ignore) setChargement(false);
      });
    return () => {
      ignore = true;
    };
  }, [estConnecte]);

  async function inscrire(idJpo) {
    setErreur("");
    setMessage("");
    try {
      const inscription = await inscriptionsJpoApi.inscrire(idJpo);
      setInscriptions((liste) => [...liste, inscription]);
      setMessage("Votre inscription à la JPO est enregistrée.");
    } catch (e) {
      setErreur(e.message);
    }
  }

  async function annuler(inscription) {
    if (
      !window.confirm(
        "Se désinscrire de cette JPO annulera aussi toutes vos activités inscrites. Continuer ?",
      )
    )
      return;
    setErreur("");
    setMessage("");
    try {
      await inscriptionsJpoApi.annuler(inscription.idInscriptionJpo);
      setInscriptions((liste) =>
        liste.filter((item) => item.idJpo !== inscription.idJpo),
      );
      setMessage("Vous êtes désinscrit de la JPO.");
    } catch (e) {
      setErreur(e.message);
    }
  }

  if (chargement) {
    return <p className="px-5 py-12 text-[#2f2a85]">Chargement des JPO…</p>;
  }

  return (
    <section className="pb-20 overflow-hidden px-5 py-12 text-[#2f2a85] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#2f2a85]/75">
          Présentation des JPO
        </p>
        <h2 className="mt-3 text-3xl font-extrabold text-[#2f2a85] sm:text-4xl">
          Toutes nos Journées Portes Ouvertes
        </h2>
        {erreur && (
          <p className="mt-5 rounded-lg bg-red-50 p-3 text-red-700">{erreur}</p>
        )}
        {message && (
          <p className="mt-5 rounded-lg bg-green-50 p-3 text-green-700">
            {message}
          </p>
        )}

        {jpos.length === 0 ? (
          <p className="mt-8 text-slate-600">
            Aucune JPO n’est actuellement publiée.
          </p>
        ) : (
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {jpos.map((jpo) => {
              const inscription = inscriptions.find(
                (item) => item.idJpo === jpo.idJpo,
              );
              const date = new Date(`${jpo.date}T12:00:00`);
              return (
                <article
                  key={jpo.idJpo}
                  className="rounded-2xl border border-[#2f2a85]/20 bg-white p-6 shadow-sm"
                >
                  <h3 className="text-2xl font-extrabold">{jpo.titre}</h3>
                  <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="font-bold uppercase tracking-wide text-[#2f2a85]/70">
                        Date
                      </dt>
                      <dd className="mt-1 font-semibold">
                        {date.toLocaleDateString("fr-FR", {
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold uppercase tracking-wide text-[#2f2a85]/70">
                        Horaires
                      </dt>
                      <dd className="mt-1 font-semibold">
                        {jpo.heureDebut?.slice(0, 5) ?? "À préciser"}
                        {jpo.heureFin ? ` — ${jpo.heureFin.slice(0, 5)}` : ""}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="font-bold uppercase tracking-wide text-[#2f2a85]/70">
                        Lieu
                      </dt>
                      <dd className="mt-1 font-semibold">
                        {jpo.lieu ||
                          "Université Gustave Eiffel — 17 rue Jablinot, 77100 Meaux"}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    {!jpo.inscriptionPossible ? (
                      <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600">
                        <FaLock /> Inscriptions fermées
                      </span>
                    ) : !estConnecte ? (
                      <Link
                        to="/auth?mode=inscription"
                        className="inline-flex items-center gap-2 rounded-md bg-[#00936e] px-4 py-2.5 font-semibold text-white hover:bg-[#92c56e]"
                      >
                        Se connecter pour s’inscrire
                        <FaLocationArrow />
                      </Link>
                    ) : inscription ? (
                      <>
                        <span className="rounded-full bg-green-700 px-4 py-2 text-sm font-bold text-white">
                          Inscrit
                        </span>
                        <button
                          type="button"
                          onClick={() => annuler(inscription)}
                          className="rounded-md border border-red-700 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                        >
                          Se désinscrire
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => inscrire(jpo.idJpo)}
                        className="inline-flex items-center gap-2 rounded-md bg-[#00936e] px-4 py-2.5 font-semibold text-white hover:bg-[#92c56e]"
                      >
                        S’inscrire à cette JPO
                        <FaLocationArrow />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
