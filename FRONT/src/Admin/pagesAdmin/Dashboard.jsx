// Dashboard admin : une section à la fois, choisie dans le menu de gauche

import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import BannerHead from "../../composants/miseEnPage/bannerHead";

import JPOGestion from "../CategoriesAdmin/JPOgestion";
import UsersGestion from "../CategoriesAdmin/UsersGestion";
import CommentsGestion from "../CategoriesAdmin/CommentsGestion";
import Stats from "../CategoriesAdmin/Stats";
import ActualitesGestion from "../CategoriesAdmin/ActualitesGestion";
import Projets from "../CategoriesAdmin/ProjetsAdmin";
import ContactGestion from "../CategoriesAdmin/ContactGestion";

import { useState } from "react";
import { FaCalendarAlt, FaChartBar, FaComments, FaEnvelope, FaLaptopCode, FaUsers } from "react-icons/fa";
import { MdArticle } from "react-icons/md";

export default function DashBoardAdmin() {
    const [section, setSection] = useState("jpo");
    const sections = [
        { id: "jpo", label: "Journée Porte Ouverte", Icon: FaCalendarAlt },
        { id: "utilisateurs", label: "Utilisateurs", Icon: FaUsers },
        { id: "commentaires", label: "Commentaires", Icon: FaComments },
        { id: "stats", label: "Statistiques", Icon: FaChartBar },
        { id: "actualites", label: "Actualités", Icon: MdArticle },
        { id: "projets", label: "Projets", Icon: FaLaptopCode },
        { id: "contact", label: "Contact", Icon: FaEnvelope },
    ];

    return(
        <section>
            <TitreProps titre={"Gestion du site"} />
            <BannerHead />
            <Filarial titrePage={"Gestion du site"} />
            <div className="px-4 py-8 sm:px-8 lg:py-12">
                <div className="mx-auto">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                        <nav
                            className="w-full shrink-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:sticky lg:top-6 lg:w-64"
                            role="tablist"
                            aria-label="Sections de gestion du site"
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
                                        onClick={() => setSection(id)}
                                        className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors ${
                                            section === id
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
                            {section === "jpo" && <JPOGestion />}
                            {section === "utilisateurs" && <UsersGestion />}
                            {section === "commentaires" && <CommentsGestion />}
                            {section === "stats" && <Stats />}
                            {section === "actualites" && <ActualitesGestion />}
                            {section === "projets" && <Projets />}
                            {section === "contact" && <ContactGestion />}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}