import { Link } from "react-router-dom";

function ConditionsGen() {
    return (
    <>
        <h2 className="text-sm">Dernière Mise à Jour : <span className="font-bold">13 Décembre 2026</span></h2>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">1. Objet</h3>
            <p className="text-sm">
                Les présentes Conditions Générales d'Utilisation (CGU) définissent les règles d'accès et d'utilisation du site du BUT MMI de Meaux, édité par l'Université Gustave Eiffel (IUT de Meaux, département MMI). 
                En naviguant sur le site ou en créant un compte, vous acceptez ces CGU. Si vous ne les acceptez pas, vous devez cesser d'utiliser le site.
            </p>
        </section>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">2. Définitions</h3>
            <ul className="list-disc pl-6 text-xs space-y-1 pt-2">
                <li><strong>Site :</strong> le site web du BUT MMI de Meaux.</li>
                <li><strong>Visiteur :</strong> toute personne qui consulte le site sans être connectée.</li>
                <li><strong>Utilisateur :</strong> toute personne disposant d'un compte.</li>
                <li><strong>Administrateur </strong> membre de l'équipe habilité à gérer le contenu du site.</li>
                <li><strong>Éditeur :</strong> l'Université Gustave Eiffel (voir les <Link to="/mentions-legales" className="underline underline-offset-3 text-blue-600 hover:text-blue-800">Mentions légales</Link>).</li>
            </ul>
        </section>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">3. Accès au site</h3>
            <p className="text-sm">
                Le site est accessible gratuitement à toute personne disposant d'un accès à internet. Les frais de connexion et d'équipement restent à votre charge.<br/>
                L'éditeur s'efforce de maintenir le site accessible, mais ne garantit pas une disponibilité continue : l'accès peut être interrompu sans préavis pour maintenance, mise à jour ou en cas de panne.<br/>
            </p>
            <div className="overflow-x-auto pt-3">
                <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-gray-300">
                        <tr>
                            <th className="p-2">Fonctionnalité</th>
                            <th className="p-2">Visiteur</th>
                            <th className="p-2">Utilisateur avec compte</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="border-b border-gray-200">
                            <th className="p-3 font-semibold">Consulter la formation, les projets, les actualités, le programme de la JPO et la visite virtuelle</th>
                            <td className="p-3">Oui</td>
                            <td className="p-3">Oui</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <th className="p-3 font-semibold">Poster un commentaire</th>
                            <td className="p-3">Non</td>
                            <td className="p-3">Oui</td>

                        </tr>
                        <tr className="border-b border-gray-200">
                            <th className="p-3 font-semibold">Accéder à Mon espace (informations personnelles, planning, inscriptions)</th>
                            <td className="p-3">Non</td>
                            <td className="p-3">Oui</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">4. Compte utilisateur</h3>
            <p className="text-sm">
                La création d'un compte est gratuite et facultative. Elle peut être temporairement indisponible, par exemple en dehors des périodes d'inscription à la JPO.<br/>
                Vous devez fournir des informations exactes et les tenir à jour depuis Mon espace. Une personne ne peut posséder qu'un seul compte. 
                Si vous avez moins de 15 ans, la création d'un compte nécessite l'accord d'un de vos parents ou de votre représentant légal.<br/>
                Vous êtes responsable de la confidentialité de votre mot de passe et de toute action réalisée depuis votre compte. 
                En cas de perte ou d'utilisation non autorisée, prévenez-nous sans délai via la <Link to="/contact" className="underline underline-offset-3 text-blue-600 hover:text-blue-800">page Contact</Link>. 
                Vous pouvez aussi nous demander la suppression de votre compte par ce biais.<br/>
                L'éditeur peut suspendre ou supprimer un compte qui ne respecte pas les CGU, si possible après en avoir informé l'utilisateur.
            </p>
        </section>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">5. Inscriptions à la JPO et aux événements</h3>
            <p className="text-sm">
                Les inscriptions sont personnelles, soumises aux places disponibles, et peuvent être confirmées par l'équipe. Vous pouvez annuler une inscription depuis Mon espace : si vous ne pouvez plus venir, merci de le faire pour libérer votre place.<br/>
                L'éditeur peut modifier le lieu, l'horaire ou le contenu d'un événement, ou l'annuler, notamment pour des raisons d'organisation. Les informations à jour sont celles affichées sur le site.
            </p>
        </section>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">6. Commentaires et contenus publiés</h3>
            <p className="text-sm">
                Vous restez responsable de ce que vous publiez. Il est interdit de publier :
            </p>
            <ul className="list-disc pl-6 text-xs space-y-1 pt-2">
                <li>des propos illicites : injurieux, diffamatoires, discriminatoires, haineux, violents ou incitant à la haine ;</li>
                <li>des informations personnelles sur un tiers (coordonnées, photos…) sans son accord ;</li>
                <li>des contenus publicitaires, du spam ou des liens sans rapport avec le sujet ;</li>
                <li>des contenus qui portent atteinte aux droits d'un tiers (droit d'auteur, image…).</li>
            </ul>
            <p className="text-sm pt-2">
                Vous pouvez modifier ou supprimer vos propres commentaires. Les administrateurs peuvent masquer ou supprimer, sans préavis, un commentaire qui ne respecte pas ces règles.<br/>
                En publiant un commentaire, vous autorisez l'éditeur à l'afficher gratuitement sur le site tant qu'il y figure. Vous en conservez les droits.<br/>
                Pour signaler un contenu, utilisez la <Link to="/contact" className="underline underline-offset-3 text-blue-600 hover:text-blue-800">page Contact</Link>. L'éditeur retire rapidement tout contenu manifestement illicite qui lui est signalé.
            </p>
        </section>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">7. Comportements interdits</h3>
            <p className="text-sm">
                Il est interdit de :
            </p>
            <ul className="list-disc pl-6 text-xs space-y-1 pt-2">
                <li>tenter d'accéder à des zones ou à des données non autorisées (notamment l'espace d'administration) ou au compte d'une autre personne ;</li>
                <li>usurper l'identité d'un tiers ;</li>
                <li>perturber le fonctionnement du site (attaques, surcharge, scripts automatisés, extraction massive de données) ou y introduire un code malveillant ;</li>
                <li>utiliser le site à des fins illicites, commerciales ou publicitaires.</li>
            </ul>
            <p className="text-sm pt-2">
                Tout manquement peut entraîner la suspension du compte, et des poursuites si la loi le permet.
            </p>
        </section>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">8. Propriété intellectuelle</h3>
            <p className="text-sm">
                L'ensemble du site (textes, logos, images, vidéos, modèles 2D/3D, structure et code) appartient à l'Université Gustave Eiffel ou est utilisé avec l'autorisation de ses titulaires. 
                Toute reproduction, modification ou diffusion, totale ou partielle, sans autorisation écrite préalable est interdite, sauf exceptions prévues par la loi (par exemple, une courte citation avec indication de la source).
            </p>
        </section>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">9. Données personnelles et cookies</h3>
            <p className="text-sm">
                Le traitement de vos données est décrit dans la <Link to="/politique-confidentialite" className="underline underline-offset-3 text-blue-600 hover:text-blue-800">Politique de confidentialité</Link>, 
                et l'utilisation des cookies dans la <Link to="/cookies" className="underline underline-offset-3 text-blue-600 hover:text-blue-800">Politique de cookies</Link>.
            </p>
        </section>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">10. Liens externes et contenus tiers</h3>
            <p className="text-sm">
                Le site renvoie vers des services tiers (YouTube, Instagram, LinkedIn, Google Maps) et intègre des contenus fournis par Google. Ces services sont soumis à leurs propres conditions d'utilisation. L'éditeur n'est responsable ni de leur contenu ni de leur disponibilité.
            </p>
        </section>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">11. Responsabilité</h3>
            <p className="text-sm">
                L'éditeur s'efforce de fournir des informations exactes et à jour, mais ne peut garantir l'absence d'erreurs : les dates, horaires et programmes peuvent évoluer. 
                Dans les limites permises par la loi, l'éditeur n'est pas responsable des interruptions du site, des dysfonctionnements liés à votre équipement ou à votre connexion, ni de l'usage que vous faites des informations publiées.
            </p>
        </section>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">12. Modification des CGU</h3>
            <p className="text-sm">
                L'éditeur peut modifier les CGU, notamment pour suivre l'évolution du site ou de la réglementation. La date de dernière mise à jour est indiquée en haut de cette page. Continuer à utiliser le site après une modification vaut acceptation de la nouvelle version.
            </p>
        </section>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">13. Droit applicable et litiges</h3>
            <p className="text-sm">
                Les présentes CGU sont soumises au droit français. En cas de difficulté, contactez-nous d'abord pour rechercher une solution amiable. À défaut, le litige sera porté devant les juridictions françaises compétentes [à confirmer par le service juridique de l'université].
            </p>
        </section>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">14. Contact</h3>
            <p className="text-sm">
                Pour toute question sur ces CGU, utilisez la <Link to="/contact" className="underline underline-offset-3 text-blue-600 hover:text-blue-800">page Contact</Link>.
            </p>
        </section>
    </>
    );
}

export default ConditionsGen;