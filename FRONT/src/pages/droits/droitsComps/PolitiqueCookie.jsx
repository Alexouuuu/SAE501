// commencé par Seb , à terminer par Témi 
// continue en utilisant la meme structure

function PolitiqueCookie() {
    return ( 
    <>
        <h2 className="text-sm">Dernière Mise à Jour : <span className="font-bold">10 Décembre 2026</span></h2>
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
                Le site du BUT MMI n'utilise pas de cookies Publicitaires ni aucun outil de mesure d'audience.<br/>
                Les seuls cookies susceptibles d'être déposés sont les suivants :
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
                            <td className="p-3">Afficher la carte d'accès à l'IUT et la visite virtuelle(Street View)</td>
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
                    Certaines pages intègrent des contenus fournis par Google : la carte d'accès à l'IUT, la visite vitruelle et des vidéos Youtube.<br/>
                </p>
            </section>
        </section>
    </> 
    );
}

export default PolitiqueCookie;