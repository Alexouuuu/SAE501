package SAE501._PC.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import SAE501._PC.entity.MessageContact;
import SAE501._PC.service.MessageContactService;
import SAE501._PC.service.SessionAuth;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/contact")
public class ContactController {
    
    private final MessageContactService messageContactService;
    private final SessionAuth sessionAuth;
    
    public ContactController(MessageContactService messageContactService, SessionAuth sessionAuth) {
        this.messageContactService = messageContactService;
        this.sessionAuth = sessionAuth;
    }
    
    @GetMapping("/admin")
    public List<MessageContact> listerTous(HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return messageContactService.listerTous();
    }
    
    @PatchMapping("/{idMessage}/lire")
    public MessageContact lire(@PathVariable Long idMessage, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return messageContactService.lire(idMessage);
    }
}
