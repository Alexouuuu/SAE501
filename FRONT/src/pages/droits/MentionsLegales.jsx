// Sebastian Chisiu
// Mentions légales

import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import BannerHead from "../../composants/miseEnPage/bannerHead";

import Espacement from "../../composants/miseEnPage/espacement"

import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Menu commun aux pages juridiques
const liensdroits = [
    {id : 1, titre : "Conditions Générales d'Utilisation", lien : "/cgu"},
    {id : 2, titre : "Politique de Cookies", lien : "/cookies"},
    {id : 3, titre : "Mentions Légales", lien : "/mentions-legales"},
    {id : 4, titre : "Politique de confidentialité", lien : "/politique-confidentialite"},
]

export default function MentionsLegales() {
    const [activePage, setActivePage] = useState("/mentions-legales");
    const contentRef = useRef(null);
    const navigationRef = useRef(null);

    // Grand écran : le menu reste épinglé pendant qu'on lit le texte
    useEffect(() => {
        const media = gsap.matchMedia();

        media.add("(min-width: 1024px)", () => {
            const content = contentRef.current;
            const navigation = navigationRef.current;
            if (!content || !navigation) return;

            ScrollTrigger.create({
                trigger: content,
                start: "top top+=96",
                endTrigger: content,
                end: () => `bottom top+=${navigation.offsetHeight + 96}`,
                pin: navigation,
                pinSpacing: false,
                invalidateOnRefresh: true,
            });
        });

        return () => media.revert();
    }, []);

    return (
        <section>
            <TitreProps titre={"Mentions Légales"}></TitreProps>
            <BannerHead />
            <Filarial titrePage={"Mentions Légales"} />

            <div ref={contentRef} className="mx-auto my-15 flex w-[85%] max-w-7xl flex-col gap-8 lg:flex-row lg:gap-12">
                {/* Menu des pages juridiques */}
                <nav ref={navigationRef} aria-label="Pages juridiques" className="self-start lg:w-64 lg:shrink-0">
                    {liensdroits.map((lien) => (
                        <Link
                            key={lien.id}
                            to={lien.lien}
                            state={{ sansTransition: true }}
                            onClick={() => setActivePage(lien.lien)}
                            aria-current={activePage === lien.lien ? "page" : undefined}
                            className={`mb-2 block rounded px-3 py-2 hover:underline ${
                                activePage === lien.lien
                                    ? "bg-blue-50 font-semibold text-[#2f2a85]"
                                    : "text-blue-500"
                            }`}
                        >
                            {lien.titre}
                        </Link>
                    ))}
                </nav>

                {/* Titre et texte de la page */}
                <section aria-label="titre et texte" className="min-w-0 flex-1">
                    <h1 className="mb-8 text-3xl font-bold text-gray-800">
                    Mentions Légales
                    </h1>
                    <hr className="my-3 border-gray-300"/>

                    <article>
                        <h2 className="text-sm">Dernière Mise à Jour : <span className="font-bold">09 Décembre 2026</span> </h2>

                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">1. Éditeur du site web</h3>
                            <p className="text-sm pb-1.5">Ce site web est édité par l'Université Gustave Eiffel, IUT de Meaux, département MMI.</p>
                            <address className="text-sm not-italic">
                                17 Rue Jablinot, 77100 Meaux, Île-de-France.<br/>
                                Téléphone : <a href="tel:+33164364415" className="underline underline-offset-3 text-blue-600 hover:text-blue-700">01 64 36 44 15 </a><br/>
                                Email : <a href="mailto:" className="text-blue-600 underline underline-offset-3 hover:text-blue-700">placeholder@example.fr </a><br/>
                                Établissement public
                            </address>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">2. Directeur de la publication</h3>
                            <p className="text-sm">
                                M. Laroussi Reda, <span className="font-semibold">Chef de Département MMI</span> sur le site de Meaux.
                            </p>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">3. Réalisation du site web</h3>
                            <p className="text-sm">
                                Ce site a été réalisé dans le cadre de la SAÉ 501 du BUT MMI par : 
                            </p>
                            <ul className="list-disc pl-6 text-xs space-y-1 pt-2">
                                <li>Sebastian Chisiu - Chef d'équipe</li>
                                <li>Maxime Derènes</li>
                                <li>Témi Kergastel</li>
                                <li>Ethan Bouquet</li>
                            </ul>
                            <p className="text-sm py-2">
                                Sous la supervision de :
                            </p>
                            <ul className="list-disc pl-6 text-xs space-y-1">
                                <li>Laroussi Reda - Développement Back</li>
                                <li>Boucetta Cherifa - Développement Back</li>
                                <li>El Korchi Mohammed - Développement Front</li>
                                <li>Louise-Alexandrine Patrick - Développement 3D</li>
                                <li>Nguyen Minh Duc - Gestion de projet</li>
                            </ul>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">4. Hébergement</h3>
                            <p className="text-sm">
                                [...]
                            </p>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">5. Propriété Intellectuelle</h3>
                            <p className="text-sm">
                                L'ensemble du site (y compris textes, logos, images, vidéos, modèle 3D/2D) appartient à l'Université Gustave Eiffel ou être utilisé avec autorisations.<br/> Toute reproduction sans accord est interdite.
                            </p>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">6. Crédits</h3>
                            <p className="text-sm">
                                Motif des bannières : « Topography » par Steve Schoger, <a href="https://heropatterns.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 underline underline-offset-3">Hero Patterns</a>, sous licence <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 underline underline-offset-3">CC BY 4.0</a> (couleurs modifiées).
                            </p>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">7. Liens Externes</h3>
                            <p className="text-sm">
                                L'éditeur du site web n'est pas responsable du contenu des sites vers lesquels pointent les liens présents sur le site (Youtube, Instagram, LinkedIn, Google Maps).
                            </p>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">8. Contact</h3>
                            <Link to="/contact" className="text-sm text-blue-600 hover:text-blue-800 underline underline-offset-3">Accéder à la page contact</Link>
                        </section>
                    </article>
                </section>
            </div>
            <Espacement />
        </section>
    )
}