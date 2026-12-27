package SAE501._PC.controller;

import SAE501._PC.dto.InteresseRequest;
import SAE501._PC.dto.AdresseRequest;
import SAE501._PC.dto.PasswordRequest;
import SAE501._PC.dto.ProfilRequest;
import SAE501._PC.dto.RoleRequest;
import SAE501._PC.dto.UtilisateurAdminRequest;
import SAE501._PC.dto.UtilisateurAdminResponse;
import SAE501._PC.dto.SuppressionCompteRequest;
import SAE501._PC.entity.Adresse;
import SAE501._PC.entity.Utilisateur;
import SAE501._PC.enums.Role;
import SAE501._PC.service.SessionAuth;
import SAE501._PC.service.UtilisateurService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.server.ResponseStatusException;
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

    // "/moi" = l'utilisateur connecté. Pas d'id dans l'URL, sinon on pourrait modifier le profil de quelqu'un d'autre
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

    @GetMapping("/moi/adresse")
    public ResponseEntity<Adresse> monAdresse(HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        Adresse adresse = utilisateurService.trouverAdresse(idUtilisateur);
        return adresse == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(adresse);
    }

    @PutMapping("/moi/adresse")
    public Adresse modifierAdresse(@RequestBody AdresseRequest donnees, HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        return utilisateurService.modifierAdresse(
            idUtilisateur,
            donnees.adresse(),
            donnees.complementAdresse(),
            donnees.codePostal(),
            donnees.ville()
        );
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

    // Témi
    @DeleteMapping("/moi")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerMonCompte(@RequestBody SuppressionCompteRequest donnees, HttpServletRequest request) {
        Long idUtilisateur = sessionAuth.utilisateurId(request.getSession(false));
        utilisateurService.supprimerMonCompte(idUtilisateur, donnees.password());
        sessionAuth.fermer(request.getSession(false));
    }

    // @RequestParam lit un paramètre après le "?" de l'URL -> GET /api/utilisateurs/admin?role=ADMIN
    @GetMapping("/admin")
    public List<Utilisateur> listerParRole(@RequestParam Role role, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return utilisateurService.listerParRole(role);
    }

    @GetMapping("/admin/tous")
    public List<UtilisateurAdminResponse> listerTousAdmin(HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return utilisateurService.listerTousAdmin();
    }

    @GetMapping("/admin/{idUtilisateur}")
    public Utilisateur trouver(@PathVariable Long idUtilisateur, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return utilisateurService.trouver(idUtilisateur);
    }

    @PutMapping("/admin/{idUtilisateur}")
    public UtilisateurAdminResponse modifierParAdmin(
        @PathVariable Long idUtilisateur,
        @RequestBody UtilisateurAdminRequest donnees,
        HttpServletRequest request
    ) {
        sessionAuth.exigerAdmin(request.getSession(false));
        Long idAdmin = sessionAuth.utilisateurId(request.getSession(false));
        return utilisateurService.modifierParAdmin(idAdmin, idUtilisateur, donnees);
    }

    @PatchMapping("/{idUtilisateur}/role")
    public Utilisateur changerRole(@PathVariable Long idUtilisateur, @RequestBody RoleRequest donnees, HttpServletRequest request) {
        sessionAuth.exigerAdmin(request.getSession(false));
        return utilisateurService.changerRole(idUtilisateur, donnees.role());
    }

    @DeleteMapping("/admin/{idUtilisateur}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long idUtilisateur, HttpServletRequest request) {
        Long idAdmin = sessionAuth.utilisateurId(request.getSession(false));
        sessionAuth.exigerAdmin(request.getSession(false));
        if (idAdmin.equals(idUtilisateur)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Vous ne pouvez pas supprimer votre propre compte."
            );
        }
        utilisateurService.supprimer(idUtilisateur);
    }
}
