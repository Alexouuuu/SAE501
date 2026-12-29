package SAE501._PC.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import SAE501._PC.entity.MessageContact;
import SAE501._PC.dto.ConfigurationContactRequest;
import SAE501._PC.dto.ConfigurationContactResponse;
import SAE501._PC.dto.MessageContactRequest;
import SAE501._PC.service.ConfigurationContactService;
import SAE501._PC.service.MessageContactService;
import SAE501._PC.service.SessionAuth;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/contact")
public class ContactController {
    
    private final MessageContactService messageContactService;
    private final SessionAuth sessionAuth;
    private final ConfigurationContactService configurationContactService;
    
    public ContactController(
        MessageContactService messageContactService,
        SessionAuth sessionAuth,
        ConfigurationContactService configurationContactService
    ) {
        this.messageContactService = messageContactService;
        this.sessionAuth = sessionAuth;
        this.configurationContactService = configurationContactService;
    }
    
    @GetMapping("/admin")
    public List<MessageContact> listerTous(HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return messageContactService.listerTous();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MessageContact envoyer(@RequestBody MessageContactRequest donnees) {
        return messageContactService.creer(
            donnees.nom(),
            donnees.prenom(),
            donnees.email(),
            donnees.sujet(),
            donnees.message()
        );
    }
    
    @PatchMapping("/{idMessage}/lire")
    public MessageContact lire(@PathVariable Long idMessage, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return messageContactService.lire(idMessage);
    }

    @GetMapping("/config")
    public ConfigurationContactResponse lireConfig(HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return configurationContactService.lire();
    }

    @PutMapping("/config")
    public ConfigurationContactResponse modifierConfig(
        @RequestBody ConfigurationContactRequest donnees,
        HttpServletRequest request
    ) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return configurationContactService.modifier(donnees.emailReception());
    }
}
