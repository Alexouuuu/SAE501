package SAE501._PC.controller;

import SAE501._PC.dto.InteresseRequest;
import SAE501._PC.dto.PasswordRequest;
import SAE501._PC.dto.ProfilRequest;
import SAE501._PC.dto.RoleRequest;
import SAE501._PC.entity.Utilisateur;
import SAE501._PC.enums.Role;
import SAE501._PC.service.SessionAuth;
import SAE501._PC.service.UtilisateurService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/utilisateurs")
public class UtilisateurController {

    private final UtilisateurService utilisateurService;
    private final SessionAuth sessionAuth;

    public UtilisateurController(UtilisateurService utilisateurService, SessionAuth sessionAuth) {
        this.utilisateurService = utilisateurService;
        this.sessionAuth = sessionAuth;
    }

    // Nouveau : "/moi" = l'utilisateur connecté. Pas d'id dans l'URL, sinon on pourrait modifier le profil de quelqu'un d'autre
    @GetMapping("/moi")
    public Utilisateur monProfil(HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        return utilisateurService.trouver(idUtilisateur);
    }

    @PutMapping("/moi")
    public Utilisateur modifierProfil(@RequestBody ProfilRequest donnees, HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        return utilisateurService.modifierProfil(idUtilisateur, donnees.prenom(), donnees.nom(), donnees.genre(), donnees.dateNaissance(), donnees.email());
    }

    @PatchMapping("/moi/password")
    public Utilisateur modifierPassword(@RequestBody PasswordRequest donnees, HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        return utilisateurService.modifierPassword(idUtilisateur, donnees.ancien(), donnees.nouveau());
    }

    // Boolean.TRUE.equals : si le front n'envoie rien (null), on considère false au lieu de planter
    @PatchMapping("/moi/interesse")
    public Utilisateur modifierIsInteresse(@RequestBody InteresseRequest donnees, HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        return utilisateurService.modifierIsInteresse(idUtilisateur, Boolean.TRUE.equals(donnees.isInteresse()));
    }

    // Nouveau : @RequestParam lit un paramètre après le "?" de l'URL -> GET /api/utilisateurs/admin?role=ADMIN
    @GetMapping("/admin")
    public List<Utilisateur> listerParRole(@RequestParam Role role, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return utilisateurService.listerParRole(role);
    }

    @GetMapping("/admin/{idUtilisateur}")
    public Utilisateur trouver(@PathVariable Long idUtilisateur, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return utilisateurService.trouver(idUtilisateur);
    }

    @PatchMapping("/{idUtilisateur}/role")
    public Utilisateur changerRole(@PathVariable Long idUtilisateur, @RequestBody RoleRequest donnees, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return utilisateurService.changerRole(idUtilisateur, donnees.role());
    }
}
