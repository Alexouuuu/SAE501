package SAE501._PC.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import SAE501._PC.enums.Genre;
import SAE501._PC.enums.Role;
import SAE501._PC.entity.Utilisateur;
import SAE501._PC.repository.AdresseRepo;
import SAE501._PC.repository.UtilisateurRepo;

@Service 
@Transactional 
public class UtilisateurService {
    
    private final static int Longueur_max = 255;
    
    private final UtilisateurRepo utilisateurRepo;
    private final AdresseRepo adresseRepo;
    
    public UtilisateurService(UtilisateurRepo utilisateurRepo, AdresseRepo adresseRepo) {
        this.utilisateurRepo = utilisateurRepo;
        this.adresseRepo = adresseRepo;
    }
    
    @Transactional(readOnly = true)
    public Utilisateur trouver(Long idUtilisateur) {
        return utilisateurRepo.findById(idUtilisateur).orElseThrow(() -> introuvable());
    }
    
    @Transactional(readOnly = true)
    public List<Utilisateur> listerParRole(Role role){
        if(role == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le role ne peut etre nul.");
        }
        return utilisateurRepo.findByRoleOrderByNomAsc(role);
    }
    
    public Utilisateur modifierProfil(Long idUtilisateur, String prenom, String nom, Genre genre, LocalDate dateNaissance, String email) {
        verifier(prenom,nom,email);
        Utilisateur utilisateur = trouver(idUtilisateur);
        if (!email.equalsIgnoreCase(utilisateur.getEmail()) && utilisateurRepo.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "L'email est déjà utilisé.");
        }
        utilisateur.modifierProfil(prenom, nom, genre, dateNaissance, email);
        return utilisateurRepo.save(utilisateur);
    }
    
    public Utilisateur modifierPassword(Long idUtilisateur, String ancien, String nouveau) {
        Utilisateur utilisateur = trouver(idUtilisateur);
        if(!utilisateur.verifierPassword(ancien)){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ancien mot de passe incorrect.");
        }
        if(nouveau == null || nouveau.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le mot de passe ne peut pas etre vide.");
        }
        if(nouveau.length() < 8 || nouveau.length() > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le mot de passe doit faire entre 8 et 72 caractères.");
        }
        utilisateur.modifierPassword(nouveau);
        return utilisateurRepo.save(utilisateur);
    }
    
    public Utilisateur modifierIsInteresse(Long idUtilisateur, boolean isInteresse) {
        Utilisateur utilisateur = trouver(idUtilisateur);
        utilisateur.modifierIsInteresse(isInteresse);
        return utilisateurRepo.save(utilisateur);
    }
    
    public Utilisateur changerRole(Long idUtilisateur, Role role) {
        Utilisateur utilisateur = trouver(idUtilisateur);
        if (role == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le role ne peut pas etre nul.");
        }
        if (utilisateur.getRole() == role) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cet utilisateur possède déjà ce Role");
        }
        utilisateur.changerRole(role);
        return utilisateurRepo.save(utilisateur);
    }
    
    private void verifier(String prenom, String nom, String email) {
        if (nom == null || nom.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Le nom ne peut pas etre vide.");
        }
        if (prenom == null || prenom.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Le prénom ne peut pas etre vide.");
        }
        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"L'email ne peut pas etre vide.");
        }
        if (nom.trim().length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le nom est trop long.");
        }
        if (prenom.trim().length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le prenom est trop long.");
        }
        if (email.trim().length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'email est trop long.");
        }
    }
    
    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "L'utilisateur n'existe pas."); 
    }
}
