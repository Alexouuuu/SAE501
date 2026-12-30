package SAE501._PC.controller;

import SAE501._PC.dto.ActualiteRequest;
import SAE501._PC.entity.Actualite;
import SAE501._PC.service.ActualiteService;
import SAE501._PC.service.SessionAuth;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/actualites")
public class ActualiteController {

    private final ActualiteService actualiteService;
    private final SessionAuth sessionAuth;

    public ActualiteController(ActualiteService actualiteService, SessionAuth sessionAuth) {
        this.actualiteService = actualiteService;
        this.sessionAuth = sessionAuth;
    }

    // ---------- Public (pas besoin d'être connecté) ----------

    @GetMapping
    public List<Actualite> listerPubliees() {
        return actualiteService.listerPubliees();
    }

    @GetMapping("/{idActualite}")
    public Actualite trouverPubliee(@PathVariable Long idActualite) {
        return actualiteService.trouverPubliee(idActualite);
    }

    // ---------- Admin ----------
    @GetMapping("/admin")
    public List<Actualite> listerToutes(HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return actualiteService.listerToutes();
    }

    @GetMapping("/admin/{idActualite}")
    public Actualite trouver(@PathVariable Long idActualite, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return actualiteService.trouver(idActualite);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Actualite creer(@RequestBody ActualiteRequest donnees, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        Long idAuteur = sessionAuth.utilisateurId(request.getSession(false)); // l'auteur = la personne connectée
        return actualiteService.creer(donnees.titre(), donnees.contenu(), idAuteur, donnees.idsIMG());
    }

    @PutMapping("/{idActualite}")
    public Actualite modifier(@PathVariable Long idActualite, @RequestBody ActualiteRequest donnees, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return actualiteService.modifier(idActualite, donnees.titre(), donnees.contenu(), donnees.idsIMG());
    }

    //Patch pour changer un seul attribut , pas tout l'objet
    @PatchMapping("/{idActualite}/publier")
    public Actualite publier(@PathVariable Long idActualite, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return actualiteService.publier(idActualite);
    }

    @PatchMapping("/{idActualite}/archiver")
    public Actualite archiver(@PathVariable Long idActualite, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return actualiteService.archiver(idActualite);
    }

    @DeleteMapping("/{idActualite}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long idActualite, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        actualiteService.supprimer(idActualite);
    }
}
