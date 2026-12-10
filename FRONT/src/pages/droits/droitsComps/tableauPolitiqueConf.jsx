function TableauPolitiqueConf() {
    return ( 
    <div className="overflow-x-auto pt-3">
        <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-gray-300">
                <tr>
                    <th className="p-2">Traitement</th>
                    <th className="p-2">Données collectées</th>
                    <th className="p-2">Finalité</th>
                    <th className="p-2">Base légale</th>
                    <th className="p-2">Durée de conservation</th>
                </tr>
            </thead>
            <tbody>
                <tr className="border-b border-gray-200">
                    <th className="p-3 font-semibold">Compte Utilisateur</th>
                    <td className="p-3">Prénom, nom, adresse email, mot de passe(chiffré), genre, date de Naissance, adresse Postale</td>
                    <td className="p-3">Créer et gérer votre espace personnel, vous identifier lors de la connexion</td>
                    <td className="p-3">Exécution d'une mission d'intérêt public <br/>(art. 6.1.e du RGPD)</td>
                    <td className="p-3">Jusqu'à suppression du compte, ou 3 ans après la dernière connexion</td>
                </tr>
                <tr className="border-b border-gray-200">
                    <th className="p-3 font-semibold">Inscription aux JPO</th>
                    <td className="p-3">Identité, JPO choisie, statut d'inscription, présence</td>
                    <td className="p-3">Organiser l'accueil des visiteurs lors des Journées Portes Ouvertes</td>
                    <td className="p-3">Exécution d'une mission d'intérêt public</td>
                    <td className="p-3">Jusqu'à la fin de l'année Universitaire en cours</td>
                </tr>
                <tr className="border-b border-gray-200">
                    <th className="p-3 font-semibold">Inscription aux évènements</th>
                    <td className="p-3">Identité, événement choisi, statut d'inscription, présence</td>
                    <td className="p-3">Organiser les événements et gérer le nombre de places</td>
                    <td className="p-3">Exécution d'une mission d'intérêt public</td>
                    <td className="p-3">Jusqu'à la fin de l'année Universitaire en cours</td>
                </tr>
                <tr className="border-b border-gray-200">
                    <th className="p-3 font-semibold">Commentaires</th>
                    <td className="p-3">Nom, prénom, contenu du commentaire, date de publication</td>
                    <td className="p-3">Publier et modérer les commentaires sur le site web</td>
                    <td className="p-3">Intérêt légitime (animation et modération du site)</td>
                    <td className="p-3">Jusqu'à suppression du commentaire, ou suppression du compte</td>
                </tr>
                <tr className="border-b border-gray-200">
                    <th className="p-3 font-semibold">Intérêt pour la formation</th>
                    <td className="p-3">Identité, adresse email</td>
                    <td className="p-3">Vous envoyer des informations sur le BUT MMI</td>
                    <td className="p-3">Consentement (case à cocher, modifiable à tout moment dans "Mon espace")</td>
                    <td className="p-3">3 ans maximum, ou jusqu'au retrait de votre consentement</td>
                </tr>
                <tr className="border-b border-gray-200">
                    <th className="p-3 font-semibold">Formulaire de contact</th>
                    <td className="p-3">Nom, prénom, adresse email, sujet, message</td>
                    <td className="p-3">Répondre à votre demande</td>
                    <td className="p-3">Consentement (case à cocher du formulaire)</td>
                    <td className="p-3">Le temps de traiter votre demande, puis 1 an maximum</td>
                </tr>
            </tbody>
        </table>
    </div> 
    );
}

export default TableauPolitiqueConf;