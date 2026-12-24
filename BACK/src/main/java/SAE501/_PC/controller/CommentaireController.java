package SAE501._PC.controller;

import SAE501._PC.dto.CommentaireRequest;
import SAE501._PC.dto.CommentaireResponse;
import SAE501._PC.entity.Commentaire;
import SAE501._PC.service.CommentaireService;
import SAE501._PC.service.SessionAuth;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/commentaires")
public class CommentaireController {

    private final CommentaireService commentaireService;
    private final SessionAuth sessionAuth;

    public CommentaireController(CommentaireService commentaireService, SessionAuth sessionAuth) {
        this.commentaireService = commentaireService;
        this.sessionAuth = sessionAuth;
    }

    @GetMapping("/evenement/{idEvenement}")
    public List<CommentaireResponse> listerParEvenement(
        @PathVariable Long idEvenement,
        HttpServletRequest request
    ) {
        Long idAuteur = null;
        boolean estAdmin = false;
        if (request.getSession(false) != null) {
            try {
                idAuteur = sessionAuth.utilisateurId(request.getSession(false));
                estAdmin = "ADMIN".equals(sessionAuth.role(request.getSession(false)));
            } catch (org.springframework.web.server.ResponseStatusException ignore) {
                idAuteur = null;
            }
        }
        return commentaireService.listerParEvenement(idEvenement, idAuteur, estAdmin);
    }

    @GetMapping("/admin")
    public List<Commentaire> listerTous(HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return commentaireService.listerTous();
    }

    //pas besoin d'être admin, juste connecté -> utilisateurId renvoie une erreur si personne n'est connecté
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Commentaire creer(@RequestBody CommentaireRequest donnees, HttpServletRequest request) {
        Long idAuteur = sessionAuth.utilisateurId(request.getSession(false));
        return commentaireService.creer(donnees.contenu(), idAuteur, donnees.idEvenement());
    }

    @PutMapping("/{idCommentaire}")
    public Commentaire modifier(@PathVariable Long idCommentaire, @RequestBody CommentaireRequest donnees, HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        return commentaireService.modifier(idCommentaire, donnees.contenu(), idUtilisateur);
    }

    @PatchMapping("/{idCommentaire}/publier")
    public Commentaire publier(@PathVariable Long idCommentaire, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return commentaireService.publier(idCommentaire);
    }

    @PatchMapping("/{idCommentaire}/masquer")
    public Commentaire masquer(@PathVariable Long idCommentaire, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return commentaireService.masquer(idCommentaire);
    }

    // Nouveau : DELETE pour supprimer. Ici c'est une suppression logique (statut SUPPRIME), donc on renvoie le commentaire
    // estAdmin : l'admin peut supprimer n'importe quel commentaire, les autres seulement le leur (vérifié dans le service)
    @DeleteMapping("/{idCommentaire}")
    public Commentaire supprimer(@PathVariable Long idCommentaire, HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        boolean estAdmin = "ADMIN".equals(sessionAuth.role(request.getSession(false)));
        return commentaireService.supprimer(idCommentaire, idUtilisateur, estAdmin);
    }

    // Suppression définitive (la ligne est effacée en base), admin seulement
    @DeleteMapping("/{idCommentaire}/definitif")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerDefinitivement(@PathVariable Long idCommentaire, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        commentaireService.supprimerDefinitivement(idCommentaire);
    }
}
