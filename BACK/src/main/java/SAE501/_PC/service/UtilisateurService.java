package SAE501._PC.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import SAE501._PC.enums.Genre;
import SAE501._PC.enums.Role;
import SAE501._PC.dto.UtilisateurAdminRequest;
import SAE501._PC.dto.UtilisateurAdminResponse;
import SAE501._PC.entity.Adresse;
import SAE501._PC.entity.Utilisateur;
import SAE501._PC.repository.AdresseRepo;
import SAE501._PC.repository.CommentaireRepo;
import SAE501._PC.repository.InscriptionEvenementRepo;
import SAE501._PC.repository.InscriptionJpoRepo;
import SAE501._PC.repository.MessageContactRepo;
import SAE501._PC.repository.UtilisateurRepo;

@Service 
@Transactional 
public class UtilisateurService {
    
    private final static int LONGUEUR_MAX = 255;
    
    private final UtilisateurRepo utilisateurRepo;
    private final AdresseRepo adresseRepo;
    private final InscriptionJpoRepo inscriptionJpoRepo;
    private final InscriptionEvenementRepo inscriptionEvenementRepo;
    private final CommentaireRepo commentaireRepo;
    private final MessageContactRepo messageContactRepo;
    
    public UtilisateurService(
        UtilisateurRepo utilisateurRepo,
        AdresseRepo adresseRepo,
        InscriptionJpoRepo inscriptionJpoRepo,
        InscriptionEvenementRepo inscriptionEvenementRepo,
        CommentaireRepo commentaireRepo,
        MessageContactRepo messageContactRepo
    ) {
        this.utilisateurRepo = utilisateurRepo;
        this.adresseRepo = adresseRepo;
        this.inscriptionJpoRepo = inscriptionJpoRepo;
        this.inscriptionEvenementRepo = inscriptionEvenementRepo;
        this.commentaireRepo = commentaireRepo;
        this.messageContactRepo = messageContactRepo;
    }
    
    @Transactional(readOnly = true)
    public Utilisateur trouver(Long idUtilisateur) {
        return utilisateurRepo.findById(idUtilisateur).orElseThrow(() -> introuvable());
    }

    @Transactional(readOnly = true)
    public Adresse trouverAdresse(Long idUtilisateur) {
        Utilisateur utilisateur = trouver(idUtilisateur);
        if (utilisateur.getIdAdresse() == null) {
            return null;
        }
        return adresseRepo.findById(utilisateur.getIdAdresse()).orElse(null);
    }

    public Adresse modifierAdresse(
        Long idUtilisateur,
        String adresse,
        String complementAdresse,
        String codePostal,
        String ville
    ) {
        verifierAdresse(adresse, complementAdresse, codePostal, ville);
        Utilisateur utilisateur = trouver(idUtilisateur);
        Adresse adresseExistante = utilisateur.getIdAdresse() == null
            ? null
            : adresseRepo.findById(utilisateur.getIdAdresse()).orElse(null);
        String adresseNettoyee = adresse.trim();
        String complementNettoye = complementAdresse == null || complementAdresse.isBlank()
            ? null
            : complementAdresse.trim();
        String codePostalNettoye = codePostal.trim();
        String villeNettoyee = ville.trim();

        if (adresseExistante == null) {
            adresseExistante = adresseRepo.save(new Adresse(
                adresseNettoyee,
                complementNettoye,
                codePostalNettoye,
                villeNettoyee
            ));
            utilisateur.definirIdAdresse(adresseExistante.getIdAdresse());
            utilisateurRepo.save(utilisateur);
            return adresseExistante;
        }

        adresseExistante.modifierAdresse(
            adresseNettoyee,
            complementNettoye,
            codePostalNettoye,
            villeNettoyee
        );
        return adresseRepo.save(adresseExistante);
    }
    
    @Transactional(readOnly = true)
    public List<Utilisateur> listerParRole(Role role){
        if(role == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le role ne peut etre nul.");
        }
        return utilisateurRepo.findByRoleOrderByNomAsc(role);
    }

    @Transactional(readOnly = true)
    public List<UtilisateurAdminResponse> listerTousAdmin() {
        List<Utilisateur> utilisateurs = utilisateurRepo.findAllByOrderByNomAscPrenomAsc();
        List<Long> idsAdresse = utilisateurs.stream()
            .map(Utilisateur::getIdAdresse)
            .filter(Objects::nonNull)
            .distinct()
            .toList();
        Map<Long, Adresse> adresses = adresseRepo.findAllById(idsAdresse).stream()
            .collect(Collectors.toMap(Adresse::getIdAdresse, adresse -> adresse));

        return utilisateurs.stream()
            .map(utilisateur -> versReponseAdmin(utilisateur, adresses.get(utilisateur.getIdAdresse())))
            .toList();
    }

    // Tout est enregistré en une fois, si une valeur est refusée, rien n'est modifié (@Transactional)
    public UtilisateurAdminResponse modifierParAdmin(Long idAdmin, Long idUtilisateur, UtilisateurAdminRequest donnees) {
        if (donnees.role() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le role ne peut pas etre nul.");
        }
        Utilisateur utilisateur = trouver(idUtilisateur);
        // Un admin qui se retire ses droits ne pourrait plus se les rendre
        if (idAdmin.equals(idUtilisateur) && utilisateur.getRole() != donnees.role()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vous ne pouvez pas modifier votre propre rôle.");
        }

        String email = donnees.email() == null ? null : donnees.email().trim();
        modifierProfil(idUtilisateur, donnees.prenom(), donnees.nom(), donnees.genre(), donnees.dateNaissance(), email);
        utilisateur.changerRole(donnees.role());

        // Un compte sans adresse peut le rester
        boolean adresseSaisie = Stream.of(donnees.adresse(), donnees.complementAdresse(), donnees.codePostal(), donnees.ville())
            .anyMatch(valeur -> valeur != null && !valeur.isBlank());
        if (adresseSaisie || utilisateur.getIdAdresse() != null) {
            modifierAdresse(idUtilisateur, donnees.adresse(), donnees.complementAdresse(), donnees.codePostal(), donnees.ville());
        }
        return versReponseAdmin(utilisateur, trouverAdresse(idUtilisateur));
    }

    private UtilisateurAdminResponse versReponseAdmin(Utilisateur utilisateur, Adresse adresse) {
        return new UtilisateurAdminResponse(
            utilisateur.getIdUtilisateur(),
            utilisateur.getPrenom(),
            utilisateur.getNom(),
            utilisateur.getDateNaissance(),
            utilisateur.getEmail(),
            utilisateur.getGenre(),
            adresse == null ? null : adresse.getAdresse(),
            adresse == null ? null : adresse.getComplementAdresse(),
            adresse == null ? null : adresse.getCodePostal(),
            adresse == null ? null : adresse.getVille(),
            utilisateur.getRole()
        );
    }

    public void supprimer(Long idUtilisateur) {
        Utilisateur utilisateur = trouver(idUtilisateur);
        Long idAdresse = utilisateur.getIdAdresse();

        inscriptionJpoRepo.deleteByIdUtilisateur(idUtilisateur);
        inscriptionEvenementRepo.deleteByIdUtilisateur(idUtilisateur);
        commentaireRepo.deleteByIdAuteur(idUtilisateur);
        messageContactRepo.deleteByIdUtilisateur(idUtilisateur);
        utilisateurRepo.delete(utilisateur);

        if (idAdresse != null && !utilisateurRepo.existsByIdAdresse(idAdresse)) {
            adresseRepo.deleteById(idAdresse);
        }
    }

    // Témi
    // L'utilisateur supprime son compte et donne son mot de passe
    public void supprimerMonCompte(Long idUtilisateur, String password) {
        Utilisateur utilisateur = trouver(idUtilisateur);
        if (utilisateur.getRole() == Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Un admin ne peut pas supprimer son propre compte.");
        }
        if (!utilisateur.verifierPassword(password)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mot de passe incorrect.");
        }
        supprimer(idUtilisateur);
    }
    
    public Utilisateur modifierProfil(Long idUtilisateur, String prenom, String nom, Genre genre, LocalDate dateNaissance, String email) {
        verifier(prenom,nom,email);
        Utilisateur utilisateur = trouver(idUtilisateur);
        if (!email.equalsIgnoreCase(utilisateur.getEmail()) && utilisateurRepo.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "L'email est déjà utilisé.");
        }
        utilisateur.modifierProfil(prenom.trim(), nom.trim(), genre, dateNaissance, email.trim());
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
        if (nom.trim().length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le nom est trop long.");
        }
        if (prenom.trim().length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le prenom est trop long.");
        }
        if (email.trim().length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'email est trop long.");
        }
    }

    private void verifierAdresse(String adresse, String complementAdresse, String codePostal, String ville) {
        if (adresse == null || adresse.isBlank() || codePostal == null || ville == null || ville.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "L'adresse, le code postal et la ville sont obligatoires."
            );
        }
        if (adresse.trim().length() > LONGUEUR_MAX
            || (complementAdresse != null && complementAdresse.trim().length() > LONGUEUR_MAX)
            || codePostal.trim().length() > LONGUEUR_MAX
            || ville.trim().length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Un champ d'adresse dépasse 255 caractères.");
        }
        if (!codePostal.trim().matches("[0-9]{5}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le code postal doit contenir 5 chiffres.");
        }
    }
    
    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "L'utilisateur n'existe pas."); 
    }
}
