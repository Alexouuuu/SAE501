import TitreProps from "../../composants/miseEnPage/titreProps"
import Filarial from "../../composants/navigation/filArial";
import BannerHead from "../../composants/miseEnPage/bannerHead";

import JPOInscriptionsList from "./MonEspaceComps/JPOInscriptionsList";
import PlanningCreation from "./MonEspaceComps/PlanningCreation";
import MesInformations from "./MonEspaceComps/MesInformations";

import { useSearchParams } from "react-router-dom";
import { FaCalendarAlt, FaClipboardList, FaUserCog } from "react-icons/fa";

// Espace personnel en onglets : informations, planning et inscriptions JPO
export default function MonEspace() {
    const sections = [
        { id: "informations", label: "Mes informations", Icon: FaUserCog },
        { id: "planning", label: "Mon planning", Icon: FaCalendarAlt },
        { id: "jpo", label: "Mes inscriptions JPO", Icon: FaClipboardList },
    ];

    // Onglet dans l'URL (/mon-espace?onglet=jpo) pour y accéder par un lien
    const [searchParams, setSearchParams] = useSearchParams();
    const onglet = searchParams.get("onglet");
    const section = sections.some(({ id }) => id === onglet) ? onglet : "informations";

    return (
        <section>
            <TitreProps titre={"Mon espace"} />
            <BannerHead />
            <Filarial titrePage={"Mon espace"} />
            <div className="px-4 py-8 sm:px-8 lg:py-12">
                <div className="mx-auto">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                        <nav
                            className="w-full shrink-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:sticky lg:top-6 lg:w-64"
                            role="tablist"
                            aria-label="Sections de mon espace"
                            aria-orientation="vertical"
                        >
                            <p className="px-3 pb-3 pt-2 text-xs font-semibold uppercase tracking-wider text-[#212684]">Navigation</p>
                            <div className="flex flex-col gap-2">
                                {sections.map(({ id, label, Icon }) => (
                                    <button
                                        key={id}
                                        id={`${id}-tab`}
                                        type="button"
                                        role="tab"
                                        aria-selected={section === id}
                                        aria-controls={`${id}-panel`}
                                        tabIndex={section === id ? 0 : -1}
                                        onClick={() => setSearchParams({ onglet: id }, { replace: true })}
                                        className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors ${section === id
                                            ? "bg-[#212684]/10 text-[#212684]"
                                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                            }`}
                                    >
                                        <Icon className="shrink-0 text-base" aria-hidden="true" />
                                        <span>{label}</span>
                                    </button>
                                ))}
                            </div>
                        </nav>

                        <div
                            id={`${section}-panel`}
                            // flex-col : la section affichée peut prendre toute la hauteur (flex-1)
                            className="flex min-h-72 min-w-0 flex-1 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
                            role="tabpanel"
                            aria-labelledby={`${section}-tab`}
                            tabIndex={0}
                        >
                            {section === "informations" && <MesInformations />}
                            {section === "planning" && <PlanningCreation />}
                            {section === "jpo" && <JPOInscriptionsList />}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}