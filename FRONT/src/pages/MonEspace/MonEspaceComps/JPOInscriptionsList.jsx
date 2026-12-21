import { useEffect, useState } from "react";
import { useConfirmation } from "../../../composants/modal/useConfirmation";
import { inscriptionsJpoApi, jposApi } from "../../../services/api";
import { useJpo } from "../../../session/useJpo";
import Spinner from "../../../composants/animations/Spinner";

// Onglet « Mes inscriptions JPO » : s'inscrire ou se désinscrire de chaque JPO
export default function JPOInscriptionsList() {
  const confirmer = useConfirmation(); // modal de confirmation du site (au lieu du confirm() du navigateur)
  // Inscriptions JPO partagées avec le reste du site (page JPO, programme)
  const { rechargerInscriptions } = useJpo();
  const [jpos, setJpos] = useState([]);
  const [inscriptions, setInscriptions] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  // Relit les JPO (par date) et les inscriptions non annulées
  async function charger() {
    setChargement(true);
    try {
      const [listeJpos, listeInscriptions] = await Promise.all([
        jposApi.lister(),
        inscriptionsJpoApi.mesInscriptions(),
      ]);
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
    } catch (e) {
      setErreur(e.message);
    } finally {
      setChargement(false);
    }
  }

  // Premier chargement (protégé contre une réponse tardive)
  useEffect(() => {
    let ignore = false;
    Promise.all([jposApi.lister(), inscriptionsJpoApi.mesInscriptions()])
      .then(([listeJpos, listeInscriptions]) => {
        if (!ignore) {
          // JPO dans l'ordre chronologique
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
  }, []);

  async function inscrire(idJpo) {
    setErreur("");
    setMessage("");
    try {
      await inscriptionsJpoApi.inscrire(idJpo);
      setMessage("Vous êtes inscrit à cette JPO.");
      await charger();
      rechargerInscriptions();
    } catch (e) {
      setErreur(e.message);
    }
  }

  async function annuler(idJpo) {
    const inscription = inscriptions.find((item) => item.idJpo === idJpo);
    if (!inscription) return;
    const ok = await confirmer({
      titre: "Se désinscrire de la JPO",
      message: "Se désinscrire de cette JPO annulera aussi toutes vos activités inscrites. Continuer ?",
      libelleConfirmer: "Me désinscrire",
      libelleAnnuler: "Garder mon inscription",
    });
    if (!ok) return;
    setErreur("");
    setMessage("");
    try {
      await inscriptionsJpoApi.annuler(inscription.idInscriptionJpo);
      setMessage("Inscription JPO et activités associées annulées.");
      await charger();
      rechargerInscriptions();
    } catch (e) {
      setErreur(e.message);
    }
  }

  // Trouve l'inscription complète pour afficher son état.
  function inscriptionJpo(idJpo) {
    return inscriptions.find((item) => item.idJpo === idJpo);
  }

  return (
    <section>
      <h2 className="text-2xl font-bold text-slate-900">
        Mes inscriptions JPO
      </h2>
      <p className="mt-1 text-slate-600">
        Inscrivez-vous aux éditions proposées ou retirez-vous d’une JPO.
      </p>

      {erreur && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-red-700">{erreur}</p>
      )}

      {message && (
        <p className="mt-4 rounded-lg bg-green-50 p-3 text-green-700">
          {message}
        </p>
      )}

      {chargement ? (
        <Spinner label="Chargement des JPO…" />
      ) : jpos.length === 0 ? (
        <p className="mt-6 text-slate-600">Aucune JPO n’est disponible.</p>
      ) : (
        <div className="mt-6 grid gap-4">
          {jpos.map((jpo) => {
            const inscription = inscriptionJpo(jpo.idJpo);
            const dejaInscrit = Boolean(inscription);
            const enAttente =
              inscription?.statutInscription === "EN_ATTENTE";

            return (
              <article
                key={jpo.idJpo}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-5"
              >
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {jpo.titre}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {new Date(`${jpo.date}T12:00:00`).toLocaleDateString(
                      "fr-FR",
                      {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      },
                    )}
                    {jpo.heureDebut ? ` - ${jpo.heureDebut.slice(0, 5)}` : ""}
                    {jpo.heureFin ? ` à ${jpo.heureFin.slice(0, 5)}` : ""}
                    {jpo.lieu ? ` - ${jpo.lieu}` : ""}
                  </p>
                  {enAttente && (
                    <p className="mt-2 text-sm font-semibold text-amber-700">
                      En attente de validation
                    </p>
                  )}
                  {inscription?.statutInscription === "CONFIRMEE" && (
                    <p className="mt-2 text-sm font-semibold text-green-700">
                      Inscrit
                    </p>
                  )}
                </div>

                {dejaInscrit ? (
                  <button
                    type="button"
                    onClick={() => annuler(jpo.idJpo)}
                    className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-4 py-2 font-semibold text-red-700 transition-colors hover:border-red-700 hover:bg-red-700 hover:text-white"
                  >
                    Se désinscrire
                  </button>
                ) : jpo.inscriptionPossible ? (
                  <button
                    type="button"
                    onClick={() => inscrire(jpo.idJpo)}
                    className="cursor-pointer rounded-lg bg-mmi-vert px-4 py-2 font-semibold text-white transition-colors hover:bg-mmi-vert-clair"
                  >
                    S’inscrire
                  </button>
                ) : (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
                    Inscriptions fermées
                  </span>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
