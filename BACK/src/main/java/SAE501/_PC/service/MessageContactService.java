package SAE501._PC.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import SAE501._PC.dto.MessageContactRequest;
import SAE501._PC.entity.MessageContact;
import SAE501._PC.repository.MessageContactRepo;

@Service
@Transactional
public class MessageContactService {

    // Mêmes limites que le formulaire (contact.jsx)
    private static final int LONGUEUR_CHAMP = 255;

    private final MessageContactRepo messageContactRepo;

    public MessageContactService(MessageContactRepo messageContactRepo) {
        this.messageContactRepo = messageContactRepo;
    }

    // Tous les messages reçus, du plus récent au plus ancien (admin)
    @Transactional(readOnly = true)
    public List<MessageContact> listerTous() {
        return messageContactRepo.findAllByOrderByDateEnvoiDesc();
    }

    // Les messages envoyés par un utilisateur, du plus récent au plus ancien
    @Transactional(readOnly = true)
    public List<MessageContact> listerParUtilisateur(Long idUtilisateur) {
        return messageContactRepo.findByIdUtilisateurOrderByDateEnvoiDesc(idUtilisateur);
    }

    @Transactional(readOnly = true)
    public MessageContact trouver(Long idMessage) {
        return messageContactRepo.findById(idMessage).orElseThrow(() -> introuvable());
    }

    // Enregistre le message du formulaire. idUtilisateur est null si le visiteur n'est pas connecté.
    public MessageContact creer(MessageContactRequest donnees, Long idUtilisateur) {
        verifier(donnees);

        return messageContactRepo.save(new MessageContact(
            donnees.nom().trim(),
            donnees.prenom().trim(),
            donnees.email().trim(),
            donnees.sujet().trim(),
            donnees.message().trim(),
            idUtilisateur
        ));
    }

    public MessageContact marquerLu(Long idMessage) {
        MessageContact messageContact = trouver(idMessage);
        messageContact.marquerLu();
        return messageContactRepo.save(messageContact);
    }

    public MessageContact marquerNonLu(Long idMessage) {
        MessageContact messageContact = trouver(idMessage);
        messageContact.marquerNonLu();
        return messageContactRepo.save(messageContact);
    }

    // Enregistre la réponse de l'admin sur le message, visible dans l'espace de l'auteur.
    // Refusé si le message vient d'un visiteur sans compte : il ne pourrait jamais la lire.
    public MessageContact repondre(Long idMessage, String reponse) {
        verifierChamp(reponse, "La réponse", MessageContact.LONGUEUR_MESSAGE);
        MessageContact messageContact = trouver(idMessage);

        if (messageContact.getIdUtilisateur() == null) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "L'auteur de ce message n'a pas de compte : répondez-lui par mail."
            );
        }

        messageContact.repondre(reponse.trim());
        return messageContactRepo.save(messageContact);
    }

    // Efface la ligne en base : le message disparaît aussi de l'espace de son auteur
    public void supprimer(Long idMessage) {
        messageContactRepo.delete(trouver(idMessage));
    }

    // Refuse le message si un champ est vide ou trop long, ou si l'email est mal écrit
    private void verifier(MessageContactRequest donnees) {
        verifierChamp(donnees.nom(), "Le nom", LONGUEUR_CHAMP);
        verifierChamp(donnees.prenom(), "Le prénom", LONGUEUR_CHAMP);
        verifierChamp(donnees.email(), "L'email", LONGUEUR_CHAMP);
        verifierChamp(donnees.sujet(), "Le sujet", LONGUEUR_CHAMP);
        verifierChamp(donnees.message(), "Le message", MessageContact.LONGUEUR_MESSAGE);

        if (!donnees.email().trim().matches("[^\\s@]+@[^\\s@]+")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'email est invalide.");
        }
    }

    private void verifierChamp(String valeur, String libelle, int longueurMax) {
        if (valeur == null || valeur.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, libelle + " ne peut pas être vide.");
        }
        if (valeur.trim().length() > longueurMax) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                libelle + " ne peut pas dépasser " + longueurMax + " caractères."
            );
        }
    }

    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Le message n'existe pas.");
    }
}
