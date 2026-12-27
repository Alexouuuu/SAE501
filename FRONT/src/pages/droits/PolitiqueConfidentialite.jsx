// Politique de confidentialité
import TitreProps from "../../composants/miseEnPage/titreProps";
import Filarial from "../../composants/navigation/filArial";
import BannerHead from "../../composants/miseEnPage/bannerHead";

import Espacement from "../../composants/miseEnPage/espacement"

import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import TableauPolitiqueConf from "./droitsComps/tableauPolitiqueConf";

gsap.registerPlugin(ScrollTrigger);

// Menu commun aux pages juridiques
const liensdroits = [
    {id : 1, titre : "Conditions Générales d'Utilisation", lien : "/cgu"},
    {id : 2, titre : "Politique de Cookies", lien : "/cookies"},
    {id : 3, titre : "Mentions Légales", lien : "/mentions-legales"},
    {id : 4, titre : "Politique de confidentialité", lien : "/politique-confidentialite"},
]

export default function PolitiqueConfidentialite() {
    const [activePage, setActivePage] = useState("/politique-confidentialite");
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
            <TitreProps titre={"Politique de confidentialité"}></TitreProps>
            <BannerHead />
            <Filarial titrePage={"Politique de confidentialité"} />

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
                    Politique de confidentialité
                    </h1>
                    <hr className="my-3 border-gray-300"/>

                    <article>
                        <h2 className="text-sm">Dernière Mise à Jour : <span className="font-bold">09 Décembre 2026</span></h2>

                        <section className="pt-3">
                            <p className="text-sm">
                                Le site du BUT MMI de Meaux vous permet de découvrir la formation, de créer un compte, de vous inscrire aux Journées Portes Ouvertes (JPO) et aux évènements présents, ainsi que de commenter les actualités.<br/>
                                Pour cela, nous avons besoin de collecter certaines données personnelles. Cette page vous explique lesquelles, pour quelle raison nous les collectons, et combien de temps nous les gardons, ainsi que comment exercer vos droits.    
                            </p>
                        </section>
                        <section className="pt-3">
                            <h2 className="font-semibold py-1.5">1. Responsable du traitement</h2>
                            <p className="text-sm pb-2">
                                Les données collectées sur ce site sont traitées par :
                            </p>
                            <address className="text-sm pl-6">
                                Université Gustave Eiffel - IUT de Meaux, département MMI<br/>
                                17 Rue Jablinot, 77100 Meaux, Île-de-France<br/>
                            </address>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">2. Délégué à la protection des données</h3>
                            <p className="text-sm">
                                Pour toute question relative à vos données personnelles, vous pouvez contacter le délégué à la protection des données (DPO) de l'université.
                            </p>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">3. Données collectées et utilisation</h3>
                            <p className="text-sm">
                                Le tableau ci-dessous récapitule chaque traitement de données réalisé sur le site.
                            </p>
                            <TableauPolitiqueConf />
                            <p className="text-sm pt-2">
                                Le genre, la date de naissance et l'adresse postale nous permettent d'établir des statistiques anonymes sur le profil des personnes intéressées par la formation (âge, provenance géographique).<br/> Ces informations ne sont jamais utilisées dans d'autres fins.
                            </p>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">4. Destinataires des données</h3>
                            <p className="text-sm">
                                Vos données sont accessibles uniquement aux personnes qui en ont besoin :
                            </p>
                            <ul className="list-disc pl-6 space-y-1 pt-2 text-xs">
                                <li>Les administrateurs du site</li>
                                <li>L'équipe pédagogique du département MMI chargée de l'organisation des JPO et des événements.</li>
                            </ul>
                            <p className="text-sm pt-2">
                                Vos données personnelles ne sont ni vendues, ni louées, ni cédées à des tiers à des fins commerciales.
                            </p>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">5. Transferts de données hors de l'Union Européenne</h3>
                            <p className="text-sm">
                                Le site intègre des contenus fournis par Google (carte Google Maps, vidéos Youtube).<br/>
                                Lorsque vous affichez ces contenus, Google peut collecter des données de navigation et les transférer vers les États-Unis. Ces transferts sont encadrés par le Data Privacy Framework UE-États-Unis.<br/>
                                Pour en savoir plus, consultez notre <Link to="/cookies" className="underline underline-offset-3 text-blue-600 hover:text-blue-800">Politique de cookies</Link>.
                            </p>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">6. Sécurité des données</h3>
                            <p className="text-sm">
                                Nous mettons en place des mesures pour protéger vos données :
                            </p>
                            <ul className="list-disc text-xs pl-6 space-y-1">
                                <li>Les mots de passe sont chiffrés et ne sont jamais stockés en clair.</li>
                                <li>Le cookie de connexion est protégé contre l'accès par des scripts</li>
                                <li>L'accès aux données est limité selon le rôle de chaque utilisateur.</li>
                            </ul>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">7. Utilisateurs Mineurs</h3>
                            <p className="text-sm">
                                Si vous avez moins de 15 ans, la création d'un compte nécessite l'accord d'un de vos parents ou représentant légal.
                            </p>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">8. Vos droits</h3>
                            <p className="text-sm">
                                Conformément au Règlement général sur la protection des données (RGPD), vous disposez des droits suivants :
                            </p>
                            <ul className="list-disc pl-6 space-y-1 text-xs py-3">
                                <li><strong>Droits d'accès</strong> : savoir quelles données nous détenons sur vous</li>
                                <li><strong>Droit de Rectification</strong> : corriger des données inexactes</li>
                                <li><strong>Droit à l'effacement</strong> : demander la suppression de vos données</li>
                                <li><strong>Droit à la limitation</strong> : demander le gel temporaire de l'utilisation de vos données</li>
                                <li><strong>Droit d'opposition</strong> : vous opposer à un traitement de vos données</li>
                                <li><strong>Droit à la portabilité</strong> : récupérer vos données dans un format lisible</li>
                                <li><strong>Droit de retractation du consentement</strong> : retirer votre consentement à tout moment</li>
                            </ul>
                            <p className="text-sm">
                                Vous pouvez modifier vos informations ou supprimer votre compte directement depuis <Link to="/mon-espace" className="underline underline-offset-3 text-blue-600 hover:text-blue-800">Mon Espace</Link>.<br/>
                                Pour exercer vos autres droits, adressez-vous à <a href="mailto:placeholder@example.fr" className="text-blue-600 hover:text-blue-800 underline underline-offset-3">placeholder@example.fr</a>. Nous vous répondrons dans les plus brefs délais.
                            </p>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">9. Réclamation auprès de la CNIL</h3>
                            <p className="text-sm">
                                Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la Commission nationale de l'informatique et des libertés (CNIL) sur <a href="https://www.cnil.fr" target="_blank" className="text-blue-600 hover:text-blue-800 underline underline-offset-3">Site officiel de la CNIL</a>
                            </p>
                        </section>
                        <section className="pt-3">
                            <h3 className="font-semibold py-1.5">10. Modification de cette politique</h3>
                            <p className="text-sm">
                                Cette politique peut être mise à jour pour suivre l'évolution du site ou de la réglementation.<br/>
                                La date de la dernière mise à jour est indiquée tout en haut de cette page.
                            </p>
                        </section>
                    </article>
                </section>
            </div>
            <Espacement />
        </section>
    )
}