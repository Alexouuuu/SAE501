package SAE501._PC.controller;

import SAE501._PC.dto.EvenementRequest;
import SAE501._PC.dto.ReprogrammerRequest;
import SAE501._PC.entity.Evenement;
import SAE501._PC.service.EvenementService;
import SAE501._PC.service.SessionAuth;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/evenements")
public class EvenementController {

    private final EvenementService evenementService;
    private final SessionAuth sessionAuth;

    public EvenementController(EvenementService evenementService, SessionAuth sessionAuth) {
        this.evenementService = evenementService;
        this.sessionAuth = sessionAuth;
    }

    @GetMapping
    public List<Evenement> lister() {
        return evenementService.listerAllEvenements();
    }

    @GetMapping("/{idEvenement}")
    public Evenement trouver(@PathVariable Long idEvenement) {
        return evenementService.trouver(idEvenement);
    }

    @GetMapping("/jpo/{idJpo}")
    public List<Evenement> listerParJpo(@PathVariable Long idJpo) {
        return evenementService.listerParJpo(idJpo);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Evenement creer(@RequestBody EvenementRequest donnees, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return evenementService.creerEvenement(donnees.titre(), donnees.type(), donnees.debut(), donnees.fin(), donnees.description(), donnees.salle(), donnees.capaciteMax(), donnees.idJpo(), donnees.idsIMG());
    }

    @PutMapping("/{idEvenement}")
    public Evenement modifier(@PathVariable Long idEvenement, @RequestBody EvenementRequest donnees, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return evenementService.modifier(idEvenement, donnees.titre(), donnees.type(), donnees.description(), donnees.salle(), donnees.capaciteMax(), donnees.idsIMG());
    }

    // un PATCH peut aussi recevoir un JSON, ici juste les 2 dates
    @PatchMapping("/{idEvenement}/reprogrammer")
    public Evenement reprogrammer(@PathVariable Long idEvenement, @RequestBody ReprogrammerRequest donnees, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return evenementService.reprogrammer(idEvenement, donnees.debut(), donnees.fin());
    }

    @DeleteMapping("/{idEvenement}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long idEvenement, HttpServletRequest request) {
        // L'admin peut supprimer une activité et ses inscriptions.
        sessionAuth.exigerAdmin(request.getSession(false));
        evenementService.supprimer(idEvenement);
    }
}
