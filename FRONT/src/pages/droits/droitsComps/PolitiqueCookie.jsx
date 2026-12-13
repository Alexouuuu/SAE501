import { Link } from "react-router-dom";
// commencé par Seb , à terminer par Témi 
// continue en utilisant la meme structure

function PolitiqueCookie() {
    return ( 
    <>
        <h2 className="text-sm">Dernière Mise à Jour : <span className="font-bold">13 Décembre 2026</span></h2>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">1. Qu'est-ce qu'un Cookie ?</h3>
            <p className="text-sm">
                Un cookie est un petit fichier texte déposé sur votre appareil (Ordinateur, Téléphone, Tablette) lorsque vous consultez un site web.<br/>
                Il permet au site, ou à un service tiers, de mémoriser votre navigateur et de garder en mémoire certaines informations, comme le fait de vous être connectés pour vous éviter de le refaire à chaque fois.
            </p>
        </section>
        <section className="pt-3">
            <h3 className="font-semibold py-1.5">2. Cookies utilisés sur ce site</h3>
            <p className="text-sm">
                Le site du BUT MMI n'utilise ni cookies publicitaires ni outil de mesure d'audience.<br/>
                Les seuls cookies et traceurs susceptibles d'être déposés sont les suivants :
            </p>
            <div className="overflow-x-auto pt-3">
                <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-gray-300">
                        <tr>
                            <th className="p-2">Nom</th>
                            <th className="p-2">Émetteur</th>
                            <th className="p-2">Finalité</th>
                            <th className="p-2">Durée</th>
                            <th className="p-2">Consentement</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="border-b border-gray-200">
                            <th className="p-3 font-semibold">JSESSIONID</th>
                            <td className="p-3">Site BUT MMI</td>
                            <td className="p-3">Maintenir votre connexion à votre compte pendant votre visite</td>
                            <td className="p-3">Fin de la session (fermeture du navigateur ou déconnexion)</td>
                            <td className="p-3">Non requis (cookie indispensable)</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <th className="p-3 font-semibold">Cookies Google Maps</th>
                            <td className="p-3">Google </td>
                            <td className="p-3">Afficher la carte d'accès à l'IUT et la visite virtuelle (Street View)</td>
                            <td className="p-3">Jusqu'à 6 mois</td>
                            <td className="p-3">Requis</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <th className="p-3 font-semibold">Cookies Youtube</th>
                            <td className="p-3">Google (Youtube)</td>
                            <td className="p-3">Lire les vidéos de présentation de la formation et des JPO</td>
                            <td className="p-3">De la fin de session jusqu'à 6 mois</td>
                            <td className="p-3">Requis</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <th className="p-3 font-semibold">[nom de la clé utilisée]</th>
                            <td className="p-3">Site BUT MMI</td>
                            <td className="p-3">Mémoriser votre choix concernant les cookies de Google</td>
                            <td className="p-3">6 mois</td>
                            <td className="p-3">Non requis (nécessaire au respect de votre choix)</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <section className="pt-3">
                <h3 className="font-semibold py-1.5">3. Cookies Indispensables</h3>
                <p className="text-sm">
                    Le Cookie <strong>JSESSIONID</strong> est nécessaire au fonctionnement du site : sans lui vous ne pouvez pas rester connecté à votre espace personnel ni vous inscrire aux Journées Portes Ouvertes.<br/>
                    Conformément aux recommandations de la CNIL, il ne nécessite pas votre consentement. Il ne contient aucune donnée personnelle en clair et ne sert à aucun suivi.
                </p>
            </section>
            <section className="pt-3">
                <h3 className="font-semibold py-1.5">4. Cookies tiers</h3>
                <p className="text-sm">
                    Certaines pages intègrent des contenus fournis par Google : la carte d'accès à l'IUT (affichée en bas de chaque page), la visite virtuelle et des vidéos YouTube.<br/>
                    Ces contenus peuvent déposer des cookies de Google sur votre appareil et permettre à Google de recueillir certaines informations, comme votre adresse IP et des données de navigation.
                    Ce traitement relève de Google, qui agit sous sa propre responsabilité : nous vous invitons à consulter sa <a href="https://policies.google.com/privacy" className="underline underline-offset-3 text-blue-600 hover:text-blue-800">Politique de confidentialité</a>.
                </p>
            </section>
            <section className="pt-3">
                <h3 className="font-semibold py-1.5">5. Votre consentement et vos choix</h3>
                <p className="text-sm">
                    Lors de votre première visite, un bandeau vous demande si vous acceptez les cookies de Google (carte, visite virtuelle et vidéos YouTube). Aucun cookie Google n'est déposé avant votre réponse. Refuser est aussi simple qu'accepter, et ne pas répondre équivaut à un refus.<br/>
                    Si vous acceptez, la carte, la visite virtuelle et les vidéos s'affichent directement. Si vous refusez, elles sont remplacées par un encart avec un bouton « Afficher » : en cliquant dessus, vous acceptez les cookies de Google.<br/>
                    Votre choix est conservé sur votre appareil pendant 6 mois, puis il vous est redemandé. Vous pouvez le modifier à tout moment grâce au lien « Gérer les cookies » en bas de chaque page. Pour supprimer des cookies déjà déposés, utilisez les paramètres de votre navigateur (voir section 6).<br/>
                    Si vous refusez, le site reste utilisable : seuls la carte, la visite virtuelle et les vidéos ne s'affichent pas. Cela n'a aucune incidence sur votre connexion à votre compte.
                </p>
            </section>
            <section className="pt-3">
                <h3 className="font-semibold py-1.5">6. Paramétrer votre navigateur</h3>
                <p className="text-sm">
                    Vous pouvez aussi gérer les cookies depuis les paramètres de votre navigateur (Chrome, Firefox, Safari, Edge…) : consulter les cookies enregistrés, les supprimer ou bloquer ceux des sites tiers. 
                    La procédure varie selon le navigateur, consultez son aide en ligne.<br/>
                    Attention : si vous bloquez tous les cookies, y compris JSESSIONID, vous ne pourrez plus vous connecter à votre espace personnel ni vous inscrire aux Journées Portes Ouvertes.
                </p>
            </section>
            <section className="pt-3">
                <h3 className="font-semibold py-1.5">7. Données personnelles et durée de conservation</h3>
                <p className="text-sm">
                    Le cookie JSESSIONID ne contient qu'un identifiant technique, sans donnée personnelle en clair, et n'est plus valable une fois votre session terminée. Votre choix concernant les cookies est conservé 6 mois sur votre appareil, et les cookies tiers ont les durées indiquées dans le tableau ci-dessus.<br/>
                    Le traitement des données de votre compte, vos droits (accès, rectification, effacement, opposition…) et la façon de les exercer sont détaillés dans notre <Link to="/politique-confidentialite" className="underline underline-offset-3 text-blue-600 hover:text-blue-800">Politique de confidentialité</Link>.
                    Vous pouvez aussi déposer une réclamation auprès de la <a href="http://www.cnil.fr/" className="underline underline-offset-3 text-blue-600 hover:text-blue-800">CNIL</a>.
                </p>
            </section>
            <section className="pt-3">
                <h3 className="font-semibold py-1.5">8. Modification de cette politique</h3>
                <p className="text-sm">
                    Cette politique peut évoluer, par exemple si un nouveau service est ajouté au site. La date de dernière mise à jour est indiquée en haut de la page.
                </p>
            </section>
            <section className="pt-3">
                <h3 className="font-semibold py-1.5">9. Contact</h3>
                <p className="text-sm">
                    Pour toute question sur cette politique, utilisez la <Link to="/contact" className="underline underline-offset-3 text-blue-600 hover:text-blue-800">page Contact</Link>. Les informations sur l'éditeur du site figurent dans les <Link to="/mentions-legales" className="underline underline-offset-3 text-blue-600 hover:text-blue-800">Mentions légales</Link>.
                </p>
            </section>
        </section>
    </> 
    );
}

export default PolitiqueCookie;