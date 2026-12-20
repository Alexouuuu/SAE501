package SAE501._PC.controller;

import SAE501._PC.dto.JpoRequest;
import SAE501._PC.entity.JPO;
import SAE501._PC.service.JpoService;
import SAE501._PC.service.SessionAuth;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/jpos")
public class JpoController {

    private final JpoService jpoService;
    private final SessionAuth sessionAuth;

    public JpoController(JpoService jpoService, SessionAuth sessionAuth) {
        this.jpoService = jpoService;
        this.sessionAuth = sessionAuth;
    }

    @GetMapping
    public List<JPO> lister() {
        return jpoService.listerAllJpos();
    }

    @GetMapping("/{idJpo}")
    public JPO trouver(@PathVariable Long idJpo) {
        return jpoService.trouver(idJpo);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JPO creer(@RequestBody JpoRequest donnees, HttpServletRequest request) {
        // Seul un admin peut créer une JPO.
        sessionAuth.exigerAdmin(request.getSession(false));
        return jpoService.creerJpo(donnees.titre(), donnees.date(), donnees.heureDebut(), donnees.heureFin(), donnees.lieu());
    }

    @PutMapping("/{idJpo}")
    public JPO modifier(@PathVariable Long idJpo, @RequestBody JpoRequest donnees, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return jpoService.modifier(idJpo, donnees.titre(), donnees.date(), donnees.heureDebut(), donnees.heureFin(), donnees.lieu());
    }

    @PatchMapping("/{idJpo}/ouvrir")
    public JPO ouvrirInscription(@PathVariable Long idJpo, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return jpoService.ouvrirInscription(idJpo);
    }

    @PatchMapping("/{idJpo}/fermer")
    public JPO fermerInscription(@PathVariable Long idJpo, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return jpoService.fermerInscription(idJpo);
    }

    @DeleteMapping("/{idJpo}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long idJpo, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        jpoService.supprimer(idJpo);
    }
}
