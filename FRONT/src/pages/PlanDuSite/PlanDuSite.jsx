// sebastian chisiu

import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import BannerHead from "../../composants/miseEnPage/bannerHead";

import { Link } from "react-router-dom";
import { useAuth } from "../../session/useAuth";
import { useJpo } from "../../session/useJpo";

// Liens regroupés par section puis par catégorie
// visible(etat) : lien affiché seulement si la condition est vraie (connecté, admin…)
const planDuSiteData = [
    {
        id: 1,
        titreSection: "L'IUT & FORMATION",
        categories: [{
            titre: "Découverte",
            liens: [
                { nom: "Accueil", route: "/" },

                { nom: "La Formation", route: "/MMI/formation" },
                { nom: "Projets MMI", route: "/MMI/projets" },
                { nom: "Actualités MMI", route: "/MMI/actus" },

                { nom: "Visite guidée", route: "/visite-guidee" },
                { nom: "Visite Virtuelle", route: "/MMI/visite-virtuelle" },
            ]
        }, {
            titre: "Évènements & Contact",
            liens: [
                { nom: "Journée Portes Ouvertes", route: "/JPO/jpo-details" },
                { nom: "Programme de la JPO", route: "/JPO/planning-jpo" },
                { nom: "Nous contacter", route: "/contact" },
            ]
        }]
    }, {
        id: 2,
        titreSection: "ESPACE PERSONNEL",
        categories: [{
            titre: "Gestion du Compte",
            liens: [
                { nom: "Authentification", route: "/auth", visible: ({ estConnecte }) => !estConnecte },
                { nom: "S'inscrire à la JPO", route: "/auth?mode=inscription", visible: ({ estConnecte, inscriptionsOuvertes }) => !estConnecte && inscriptionsOuvertes },
                { nom: "Mon espace", route: "/mon-espace", visible: ({ estConnecte }) => estConnecte },
                { nom: "Dashboard admin", route: "/admin/dashboard", visible: ({ estAdmin }) => estAdmin },
            ]
        }, {
            titre: "Navigation",
            liens: [
                { nom: "Plan du Site", route: "/planDuSite" },
            ]
        }]
    }, {
        id: 3,
        titreSection: "LÉGAL & CONFIDENTIALITÉ",
        categories: [{
            titre: "Informations Légales",
            liens: [
                { nom: "Mentions Légales", route: "/mentions-legales" },
                { nom: "Conditions Générales d'Utilisation", route: "/cgu" },
            ]
        }, {
            titre: "Données Personnelles",
            liens: [
                { nom: "Politique de Confidentialité", route: "/politique-confidentialite" },
                { nom: "Utilisation des Cookies", route: "/cookies" },
            ]
        }]
    }
];

export default function PlanDuSite() {
    const { estConnecte, estAdmin } = useAuth();
    const { inscriptionsOuvertes } = useJpo();
    const etat = { estConnecte, estAdmin, inscriptionsOuvertes };

    return (
        <section>
            <TitreProps titre={"Plan du site"} />
            <BannerHead />
            <Filarial titrePage={"Plan du site"} />

            <nav aria-label="Plan du site" className="w-[85%] max-w-7xl mx-auto my-10">
                {planDuSiteData.map((section, index) => (
                    <div key={section.id}>
                        <h2 className="text-3xl font-bold text-mmi-bleu mb-8">{section.titreSection}</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            {section.categories.map((cat) => (
                                <div key={cat.titre} className="flex flex-col">
                                    <h3 className="text-sm font-semibold text-mmi-bleu mb-3">{cat.titre}</h3>
                                    <ul className="flex flex-col gap-1.5 mb-8">
                                        {cat.liens
                                            .filter((lien) => !lien.visible || lien.visible(etat))
                                            .map((lien) => (
                                                <li key={lien.route}>
                                                    <Link
                                                        to={lien.route}
                                                        className="text-sm text-mmi-texte-doux hover:text-mmi-bleu hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mmi-bleu"
                                                    >
                                                        {lien.nom}
                                                    </Link>
                                                </li>
                                            ))}
                                    </ul>
                                </div>
                            ))}
                        </div>

                        {/* Séparateur entre les sections */}
                        {index < planDuSiteData.length - 1 && (<hr className="border-gray-300 mb-8" />)}
                    </div>
                ))}
            </nav>
        </section>
    );
}
