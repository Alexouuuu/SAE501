import TitreProps from "../../composants/titreProps";
import Filarial from "../../composants/filArial";
import BannerHead from "../../composants/bannerHead";
import Loading from "../../composants/loading";

import ActiviteGalerie from "./JPOcomps/ActiviteGalerie";
import ActiviteInscription from "./JPOcomps/ActiviteInscription";
import ActiviteCommentaires from "./JPOcomps/ActiviteCommentaires";
import { chargerActivite } from "../../services/activites";

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const PARIS = { timeZone: "Europe/Paris" };

// "Samedi 30 janvier 2027"
function formaterDate(date) {
    const texte = date.toLocaleDateString("fr-FR", { ...PARIS, weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return texte.charAt(0).toUpperCase() + texte.slice(1);
}

// "16 h" ou "16 h 30", comme dans le programme
function formaterHeure(date) {
    const [heures, minutes] = date.toLocaleTimeString("fr-FR", { ...PARIS, hour: "2-digit", minute: "2-digit" }).split(":");
    return `${Number(heures)} h${minutes === "00" ? "" : ` ${minutes}`}`;
}

// capaciteMax à 0 ou absente : pas de limite (même règle que le back)
function decrirePlaces({ capaciteMax, nbrInscripts }) {
    if (!capaciteMax) return "Illimitées";
    const restantes = capaciteMax - nbrInscripts;
    if (restantes <= 0) return "Complet";
    if (nbrInscripts === 0) return `${capaciteMax} au maximum`;
    return `${restantes} ${restantes === 1 ? "restante" : "restantes"} sur ${capaciteMax}`;
}

function Info({ label, children }) {
    return (
        <div className="flex justify-between gap-6">
            <dt className="text-gray-600">{label}</dt>
            <dd className="min-w-0 wrap-break-word text-right font-semibold text-gray-900">{children}</dd>
        </div>
    );
}

// Activité inexistante, ou back injoignable
function Indisponible({ titre, texte }) {
    return (
        <>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#212684] sm:text-4xl">{titre}</h1>
            <p className="mt-4 leading-7 text-gray-700">{texte}</p>
            <Link to="/JPO/planning-jpo" className="mt-4 inline-block font-semibold text-[#212684] underline underline-offset-4 hover:decoration-2">
                Voir le programme
            </Link>
        </>
    );
}

export default function ActiviteDetails() {
    const { slug } = useParams();
    const [resultat, setResultat] = useState(null); // { slug, activite, erreur }
    const [version, setVersion] = useState(0); // augmente pour recharger l'activité (places restantes)

    useEffect(() => {
        let ignore = false;
        // L'id est au début du slug : "2-demonstration-des-projets" -> 2
        chargerActivite(Number.parseInt(slug))
            .then((activite) => ({ slug, activite, erreur: false }))
            .catch(() => ({ slug, activite: null, erreur: true }))
            .then((nouveau) => {
                if (!ignore) setResultat(nouveau);
            });
        return () => {
            ignore = true;
        };
    }, [slug, version]);

    const chargement = resultat?.slug !== slug;
    const activite = chargement ? null : resultat.activite;

    let TitreDansArial = activite?.titre;
    if (!activite) TitreDansArial = chargement ? "Activité" : "Activité introuvable";

    return (
        <section className="flex min-h-screen flex-col">
            <TitreProps titre={TitreDansArial} />
            <BannerHead />
            <Filarial
                titrePage={TitreDansArial}
                parent={{ nom: "Programme de la JPO", url: "/JPO/planning-jpo" }}
            />

            <div className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
                {chargement && <Loading />}

                {!chargement && !activite && (
                    resultat.erreur
                        ? <Indisponible titre="Impossible de charger l’activité" texte="Merci de réessayer dans quelques instants." />
                        : <Indisponible titre="Activité introuvable" texte="Cette activité n’existe pas ou n’est plus au programme." />
                )}

                {activite && (
                    <>
                        <h1 className="text-balance wrap-break-word text-3xl font-extrabold tracking-tight text-[#212684] sm:text-4xl">{activite.titre}</h1>

                        <div className="mt-8 grid items-start gap-8 md:grid-cols-[1fr_18rem] lg:grid-cols-[1fr_20rem] lg:gap-12">
                            {/* Infos pratiques : sous le titre sur mobile, à droite sur ordinateur */}
                            <aside aria-label="Informations pratiques" className="rounded-md border border-gray-300 p-6 md:order-last">
                                <dl className="space-y-3">
                                    {activite.type && <Info label="Type">{activite.type}</Info>}
                                    <Info label="Date">{formaterDate(activite.debut)}</Info>
                                    <Info label="Horaires">{formaterHeure(activite.debut)} – {formaterHeure(activite.fin)}</Info>
                                    <Info label="Salle">{activite.salle}</Info>
                                    <Info label="Places">{decrirePlaces(activite)}</Info>
                                </dl>
                                <ActiviteInscription
                                    key={activite.idEvenement}
                                    activite={activite}
                                    onChange={() => setVersion((actuelle) => actuelle + 1)}
                                />
                            </aside>

                            <div className="min-w-0">
                                {activite.images.length > 0 && (
                                    <ActiviteGalerie key={activite.idEvenement} images={activite.images} titre={activite.titre} />
                                )}
                                <p className="max-w-prose whitespace-pre-line wrap-break-word leading-7 text-gray-700">
                                    {activite.description?.trim() || "La description de cette activité sera bientôt disponible."}
                                </p>

                                <section aria-labelledby="titre-commentaires" className="mt-12">
                                    <h2 id="titre-commentaires" className="text-2xl font-bold text-[#212684]">Commentaires</h2>
                                    <ActiviteCommentaires key={activite.idEvenement} idEvenement={activite.idEvenement} />
                                </section>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}
