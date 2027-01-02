package SAE501._PC.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import SAE501._PC.dto.MessageContactRequest;
import SAE501._PC.dto.ReponseContactRequest;
import SAE501._PC.entity.MessageContact;
import SAE501._PC.service.MessageContactService;
import SAE501._PC.service.SessionAuth;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final MessageContactService messageContactService;
    private final SessionAuth sessionAuth;

    public ContactController(MessageContactService messageContactService, SessionAuth sessionAuth) {
        this.messageContactService = messageContactService;
        this.sessionAuth = sessionAuth;
    }

    // Ouvert à tous : si l'auteur est connecté, le message est rattaché à son compte
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MessageContact envoyer(@RequestBody MessageContactRequest donnees, HttpServletRequest request) {
        return messageContactService.creer(donnees, idUtilisateurOuNull(request.getSession(false)));
    }

    // Messages de l'utilisateur connecté. Son id vient de la session et non de l'URL :
    // personne ne peut donc lire les messages d'un autre en changeant l'id.
    @GetMapping("/moi")
    public List<MessageContact> listerMesMessages(HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        return messageContactService.listerParUtilisateur(idUtilisateur);
    }

    @GetMapping("/admin")
    public List<MessageContact> listerTous(HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return messageContactService.listerTous();
    }

    @PatchMapping("/{idMessage}/lire")
    public MessageContact marquerLu(@PathVariable Long idMessage, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return messageContactService.marquerLu(idMessage);
    }

    @PatchMapping("/{idMessage}/non-lu")
    public MessageContact marquerNonLu(@PathVariable Long idMessage, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return messageContactService.marquerNonLu(idMessage);
    }

    // Ajoute la réponse de l'admin, ou remplace celle qui existe déjà
    @PutMapping("/{idMessage}/reponse")
    public MessageContact repondre(
        @PathVariable Long idMessage,
        @RequestBody ReponseContactRequest donnees,
        HttpServletRequest request
    ) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return messageContactService.repondre(idMessage, donnees.reponse());
    }

    @DeleteMapping("/{idMessage}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long idMessage, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        messageContactService.supprimer(idMessage);
    }

    // Renvoie l'id de l'utilisateur connecté, ou null pour un simple visiteur (sans erreur 401)
    private Long idUtilisateurOuNull(HttpSession session) {
        if (session == null) return null;
        try {
            return sessionAuth.utilisateurId(session);
        } catch (ResponseStatusException e) {
            return null;
        }
    }
}
