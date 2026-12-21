import { Link } from "react-router-dom";
import { FaLocationArrow, FaRegCalendarAlt } from "react-icons/fa";
import { formaterHeure, slugActivite } from "../evenements";
import useActivites from "../useActivites";
import Loading from "../../../composants/animations/loading";
import { Motif } from "../../../composants/miseEnPage/motifsCotes";

// Nombre d'activités mises en avant sur la page JPO
const NB_APERCU = 3;

// Aperçu du programme sur la page JPO
export default function JPOActivites() {
    const { activites, chargement, erreur } = useActivites();
    const apercu = activites.slice(0, NB_APERCU);
    const estVide = !chargement && !erreur && activites.length === 0;
    const nbRestantes = activites.length - apercu.length;

    let texte = "Consultez les horaires et les salles, puis inscrivez-vous aux activités qui vous intéressent.";
    if (erreur) {
        texte = "Le programme n’a pas pu être chargé. Merci de réessayer dans quelques instants.";
    } else if (estVide) {
        texte = "Le programme de la journée n’est pas encore publié. Les ateliers, démonstrations et visites seront annoncés ici très bientôt.";
    }

    // Nombre d'activités, affiché sous le texte une fois le programme chargé
    const afficherNombre = !chargement && !erreur && !estVide;

    return (
        <section className="relative bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
            <Motif cote="gauche" className="hidden md:block -top-48 -bottom-36 w-1/2" />

            <div className="relative mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2 md:gap-14">
                {/* Texte en premier sur mobile, à droite sur grand écran */}
                <div className="flex flex-col items-center text-center md:order-2 md:items-start md:text-left">
                    <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[#2f2a85] sm:text-4xl lg:text-5xl">
                        Au programme
                    </h2>
                    <div aria-hidden="true" className="mt-3 h-1 w-16 rounded-full bg-[#2f2a85]" />
                    <p className="mt-5 max-w-md text-base leading-7 text-slate-600 sm:text-lg">
                        {texte}
                    </p>

                    {afficherNombre && (
                        <p className="mt-3 max-w-md text-base leading-7 text-slate-600 sm:text-lg">
                            <strong className="font-bold text-[#2f2a85]">{activites.length}</strong>{" "}
                            {activites.length === 1 ? "activité est prévue" : "activités sont prévues"} pendant la journée.
                        </p>
                    )}

                    {/* Programme vide : lien vers la visite virtuelle, sinon vers le programme */}
                    <Link
                        to={estVide ? "/MMI/visite-virtuelle" : "/JPO/planning-jpo"}
                        className="group mt-7 flex w-fit items-center gap-3 bg-[#2f2a85] px-5 py-3 font-semibold text-white transition hover:bg-[#24206b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2f2a85]"
                    >
                        {estVide ? "Visiter l'IUT en 3D en attendant" : "Voir le programme complet"}
                        <FaLocationArrow aria-hidden="true" className="mt-1 transform transition-transform duration-300 group-hover:rotate-45" />
                    </Link>
                </div>

                {estVide && (
                    <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-[#2f2a85]/30 bg-[#2f2a85]/5 px-6 py-12 text-center md:order-1">
                        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#2f2a85] text-white">
                            <FaRegCalendarAlt aria-hidden="true" className="h-7 w-7" />
                        </span>
                        <p className="mt-5 text-xl font-bold text-[#2f2a85] sm:text-2xl">
                            Programme bientôt disponible
                        </p>
                        <p className="mt-2 text-slate-600">Horaires et salles à venir</p>
                    </div>
                )}

                <div className={estVide ? "hidden" : "md:order-1"}>
                    {chargement && <Loading />}
                    <ul>
                        {apercu.map((evenement) => (
                            <li key={evenement.idEvenement} className="border-t border-[#2f2a85]/20 first:border-t-0">
                                <Link
                                    to={`/JPO/planning-jpo/${slugActivite(evenement)}`}
                                    className="group grid grid-cols-[6.5rem_1fr] items-baseline gap-4 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f2a85] sm:grid-cols-[8rem_1fr]"
                                >
                                    <span className="text-lg font-extrabold text-[#2f2a85] sm:text-xl">
                                        {formaterHeure(evenement.debut)} - {formaterHeure(evenement.fin)}
                                    </span>
                                    <span>
                                        <span className="block text-xl font-bold leading-snug text-slate-900 group-hover:underline group-hover:underline-offset-4 sm:text-2xl">
                                            {evenement.titre}
                                        </span>
                                        <span className="mt-1 block text-slate-600">Salle {evenement.salle}</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>

                    {/* Indique que la liste n'est qu'un aperçu du programme */}
                    {nbRestantes > 0 && (
                        <Link
                            to="/JPO/planning-jpo"
                            className="group flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t-2 border-dashed border-[#2f2a85]/25 pt-4 text-[#2f2a85] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f2a85]"
                        >
                            <span className="flex items-center gap-3">
                                <span className="rounded-full bg-[#2f2a85] px-3 py-1 text-sm font-bold text-white">
                                    +{nbRestantes}
                                </span>
                                <span className="font-semibold group-hover:underline group-hover:underline-offset-4">
                                    {nbRestantes === 1 ? "autre activité" : "autres activités"} au programme
                                </span>
                            </span>
                            <span className="text-sm text-slate-600">
                                {apercu.length} sur {activites.length} affichées
                            </span>
                        </Link>
                    )}
                </div>
            </div>
        </section>
    );
}
