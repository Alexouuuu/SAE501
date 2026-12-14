package SAE501._PC.controller;

import SAE501._PC.dto.ProjetRequest;
import SAE501._PC.entity.Projet;
import SAE501._PC.enums.TypeProjet;
import SAE501._PC.service.ProjetService;
import SAE501._PC.service.SessionAuth;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/projets")
public class ProjetController {

    private final ProjetService projetService;
    private final SessionAuth sessionAuth;

    public ProjetController(ProjetService projetService, SessionAuth sessionAuth) {
        this.projetService = projetService;
        this.sessionAuth = sessionAuth;
    }

    @GetMapping
    public List<Projet> listerPublies() {
        return projetService.listerProjetsPublies();
    }

    @GetMapping("/{idProjet}")
    public Projet trouverPublie(@PathVariable Long idProjet) {
        return projetService.trouverProjetPublies(idProjet);
    }

    @GetMapping("/admin")
    public List<Projet> listerTous(HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return projetService.listerAllProjets();
    }

    @GetMapping("/admin/{idProjet}")
    public Projet trouver(@PathVariable Long idProjet, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return projetService.trouver(idProjet);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Projet creer(@RequestBody ProjetRequest donnees, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        Long idAuteur = sessionAuth.utilisateurId(request.getSession(false));
        return projetService.creerProjet(
            donnees.titre(),
            donnees.contenu(),
            types(donnees),
            donnees.lienExterne(),
            idAuteur,
            donnees.idsIMG(),
            donnees.datePublication()
        );
    }

    @PutMapping("/{idProjet}")
    public Projet modifier(@PathVariable Long idProjet, @RequestBody ProjetRequest donnees, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return projetService.modifier(
            idProjet,
            donnees.titre(),
            donnees.contenu(),
            types(donnees),
            donnees.lienExterne(),
            donnees.idsIMG(),
            donnees.datePublication()
        );
    }

    @PatchMapping("/{idProjet}/publier")
    public Projet publier(@PathVariable Long idProjet, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return projetService.publier(idProjet);
    }

    @PatchMapping("/{idProjet}/archiver")
    public Projet archiver(@PathVariable Long idProjet, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return projetService.archiver(idProjet);
    }

    @DeleteMapping("/{idProjet}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long idProjet, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        projetService.supprimer(idProjet);
    }

    private List<TypeProjet> types(ProjetRequest donnees) {
        if (donnees.types() != null) {
            return donnees.types();
        }
        return donnees.type() == null ? null : List.of(donnees.type());
    }
}
