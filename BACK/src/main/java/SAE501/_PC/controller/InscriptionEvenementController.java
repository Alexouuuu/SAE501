package SAE501._PC.controller;

import SAE501._PC.dto.PresenceRequest;
import SAE501._PC.entity.InscriptionEvenement;
import SAE501._PC.service.InscriptionEvenementService;
import SAE501._PC.service.SessionAuth;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/inscriptions-evenement")
public class InscriptionEvenementController {

    private final InscriptionEvenementService inscriptionEvenementService;
    private final SessionAuth sessionAuth;

    public InscriptionEvenementController(InscriptionEvenementService inscriptionEvenementService, SessionAuth sessionAuth) {
        this.inscriptionEvenementService = inscriptionEvenementService;
        this.sessionAuth = sessionAuth;
    }

    @PostMapping("/evenement/{idEvenement}")
    @ResponseStatus(HttpStatus.CREATED)
    public InscriptionEvenement inscrire(@PathVariable Long idEvenement, HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        return inscriptionEvenementService.inscrire(idUtilisateur, idEvenement);
    }

    @GetMapping("/moi")
    public List<InscriptionEvenement> mesInscriptions(HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        return inscriptionEvenementService.listerParUtilisateur(idUtilisateur);
    }

    @GetMapping("/evenement/{idEvenement}")
    public List<InscriptionEvenement> listerParEvenement(@PathVariable Long idEvenement, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return inscriptionEvenementService.listerParEvenement(idEvenement);
    }

    @PatchMapping("/{idInscription}/confirmer")
    public InscriptionEvenement confirmer(@PathVariable Long idInscription, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return inscriptionEvenementService.confirmer(idInscription);
    }

    @PatchMapping("/{idInscription}/annuler")
    public InscriptionEvenement annuler(@PathVariable Long idInscription, HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        boolean estAdmin = "ADMIN".equals(sessionAuth.role(request.getSession(false)));
        return inscriptionEvenementService.annuler(idInscription, idUtilisateur, estAdmin);
    }

    @PatchMapping("/{idInscription}/presence")
    public InscriptionEvenement modifierPresence(@PathVariable Long idInscription, @RequestBody PresenceRequest donnees, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return inscriptionEvenementService.modifierPresence(idInscription, donnees.present());
    }
}
