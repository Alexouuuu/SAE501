package SAE501._PC.controller;

import SAE501._PC.entity.InscriptionJPO;
import SAE501._PC.dto.PresenceRequest;
import SAE501._PC.service.InscriptionJpoService;
import SAE501._PC.service.SessionAuth;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/inscriptions-jpo")
public class InscriptionJpoController {

    private final InscriptionJpoService inscriptionJpoService;
    private final SessionAuth sessionAuth;

    public InscriptionJpoController(InscriptionJpoService inscriptionJpoService, SessionAuth sessionAuth) {
        this.inscriptionJpoService = inscriptionJpoService;
        this.sessionAuth = sessionAuth;
    }

    // pas de JSON, tout est dans l'URL (la JPO) et la session (l'utilisateur)
    @PostMapping("/jpo/{idJpo}")
    @ResponseStatus(HttpStatus.CREATED)
    public InscriptionJPO inscrire(@PathVariable Long idJpo, HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        return inscriptionJpoService.inscrire(idUtilisateur, idJpo);
    }

    @GetMapping("/moi")
    public List<InscriptionJPO> mesInscriptions(HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        return inscriptionJpoService.listerParUtilisateur(idUtilisateur);
    }

    @GetMapping("/jpo/{idJpo}")
    public List<InscriptionJPO> listerParJpo(@PathVariable Long idJpo, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return inscriptionJpoService.listerParJpo(idJpo);
    }

    @PatchMapping("/{idInscription}/confirmer")
    public InscriptionJPO confirmer(@PathVariable Long idInscription, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return inscriptionJpoService.confirmer(idInscription);
    }

    @PatchMapping("/{idInscription}/presence")
    public InscriptionJPO modifierPresence(@PathVariable Long idInscription, @RequestBody PresenceRequest donnees, HttpServletRequest request) {
        // La case de présence est gérée par l'admin.
        sessionAuth.exigerAdmin(request.getSession(false));
        return inscriptionJpoService.modifierPresence(idInscription, donnees.present());
    }

    @PatchMapping("/{idInscription}/annuler")
    public InscriptionJPO annuler(@PathVariable Long idInscription, HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        boolean estAdmin = "ADMIN".equals(sessionAuth.role(request.getSession(false)));
        return inscriptionJpoService.annuler(idInscription, idUtilisateur, estAdmin);
    }
}
