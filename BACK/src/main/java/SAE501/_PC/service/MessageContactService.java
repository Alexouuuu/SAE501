package SAE501._PC.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import SAE501._PC.entity.MessageContact;
import SAE501._PC.repository.MessageContactRepo;

@Service
@Transactional
public class MessageContactService {
    
    private final MessageContactRepo messageContactRepo;
    
    public MessageContactService(MessageContactRepo messageContactRepo) {
        this.messageContactRepo = messageContactRepo;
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
