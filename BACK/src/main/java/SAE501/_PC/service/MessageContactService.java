package SAE501._PC.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import SAE501._PC.entity.MessageContact;
import SAE501._PC.repository.MessageContactRepo;

@Service
@Transactional
public class MessageContactService {
    
    private final MessageContactRepo messageContactRepo;
    private final ConfigurationContactService configurationContactService;
    private final JavaMailSender mail;
    private final String expediteur;
    
    public MessageContactService(
        MessageContactRepo messageContactRepo,
        ConfigurationContactService configurationContactService,
        JavaMailSender mail,
        @Value("${app.mail.from}") String expediteur
    ) {
        this.messageContactRepo = messageContactRepo;
        this.configurationContactService = configurationContactService;
        this.mail = mail;
        this.expediteur = expediteur;
    }
    
    @Transactional(readOnly = true)
    public List<MessageContact> listerTous() {
        return messageContactRepo.findAll();
    }
    
    @Transactional(readOnly = true)
    public MessageContact trouver(Long idMessage) {
        return messageContactRepo.findById(idMessage).orElseThrow(() -> introuvable());
    }
    
    public MessageContact lire(Long idMessage) {
        MessageContact messageContact = trouver(idMessage);
        messageContact.lire();
        return messageContactRepo.save(messageContact);
    }

    // Le message est sauvegardé avant l'envoi : une erreur SMTP ne doit pas supprimer la ligne.
    @Transactional(noRollbackFor = ResponseStatusException.class)
    public MessageContact creer(
        String nom,
        String prenom,
        String email,
        String sujet,
        String message
    ) {
        verifier(nom, prenom, email, sujet, message);
        MessageContact contact = messageContactRepo.save(new MessageContact(
            nom.trim(),
            prenom.trim(),
            email.trim(),
            sujet.trim(),
            message.trim()
        ));

        try {
            // En production, MAIL_FROM doit être une adresse autorisée par le serveur SMTP.
            if (expediteur == null || expediteur.isBlank()) {
                throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "SMTP non configuré. Renseignez MAIL_USER ou MAIL_FROM."
                );
            }

            SimpleMailMessage mailContact = new SimpleMailMessage();
            mailContact.setFrom(expediteur.trim());
            mailContact.setTo(configurationContactService.emailReception());
            mailContact.setReplyTo(email.trim());
            mailContact.setSubject("Contact site - " + sujet.trim());
            mailContact.setText(
                "Nom : " + nom.trim() + "\n"
                + "Prénom : " + prenom.trim() + "\n"
                + "Email : " + email.trim() + "\n\n"
                + message.trim()
            );
            mail.send(mailContact);
        } catch (MailException | IllegalArgumentException e) {
            throw new ResponseStatusException(
                HttpStatus.BAD_GATEWAY,
                "Message enregistré, mais l'email n'a pas pu être envoyé."
            );
        }
        return contact;
    }
    
    private void verifier(String nom, String prenom, String email,String sujet, String message) {
        if (nom == null || nom.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le nom ne peut etre vide.");
        }
        if (prenom == null || prenom.isBlank()){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le prenom ne peut etre vide.");
        }
        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'email ne peut etre vide.");
        }
        if (message == null || message.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le message ne peut etre vide.");
        }
        if (sujet == null || sujet.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le sujet ne peut etre vide.");
        }
    }
    
    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Le message n'existe pas.");
    }
}
