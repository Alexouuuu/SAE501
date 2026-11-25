package SAE501._PC.service;

import SAE501._PC.entity.Projet;
import SAE501._PC.enums.StatutProjet;
import SAE501._PC.enums.TypeProjet;
import SAE501._PC.repository.ProjetRepo;
import SAE501._PC.repository.UtilisateurRepo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List; 

@Service 
@Transactional 
public class ProjetService {
    
    private static final int Longueur_max = 255; //taille des colonnes titre et imgURL
    
    private final ProjetRepo projetRepo;
    private final UtilisateurRepo utilisateurRepo;
    
    public ProjetService(ProjetRepo projetRepo, UtilisateurRepo utilisateurRepo) {
        this.projetRepo = projetRepo;
        this.utilisateurRepo = utilisateurRepo;
    }
    
    @Transactional(readOnly = true)
    public List<Projet> listerAllProjets() {
        return projetRepo.findAll();
    }
    
    @Transactional(readOnly = true)
    public List<Projet> listerProjetsPublies() {
        return projetRepo.findByStatutProjetOrderByDatePublicationDesc(StatutProjet.PUBLIE);
    }
    
    @Transactional(readOnly = true)
    public Projet trouver(Long idProjet) {
        return projetRepo.findById(idProjet).orElseThrow(() -> introuvable());
    }
    
    @Transactional(readOnly = true)
    public Projet trouverProjetPublies(Long idProjet) {
        Projet projet = trouver(idProjet);
        if (projet.getStatutProjet() != StatutProjet.PUBLIE) {
            throw introuvable();
        }
        return projet;
    }
    
    // mettre tous les attributs présents dans le constructeur de l'entité
    public Projet creerProjet(String titre, String contenu, TypeProjet type, String imgURL, String lienExterne, Long idAuteur) {
        verifier(titre, imgURL, lienExterne);
        if(!utilisateurRepo.existsById(idAuteur)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"L'auteur n'existe pas.");
        }
        return projetRepo.save(new Projet(titre.trim(), contenu, type, imgURL, lienExterne, idAuteur));
    }
    
    public Projet modifier(Long idProjet, String titre, String contenu, String imgURL, TypeProjet type, String lienExterne) {
        verifier(titre, imgURL, lienExterne);
        Projet projet = trouver(idProjet);
        projet.modifierProjet(titre.trim(), contenu, imgURL, type, lienExterne);
        return projetRepo.save(projet);
    }
    
    public Projet publier(Long idProjet) {
        Projet projet = trouver(idProjet);
        if (projet.getStatutProjet() == StatutProjet.PUBLIE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Le projet est déjà en ligne.");
        }
        projet.publierProjet();
        return projetRepo.save(projet);
    }
    
    public Projet archiver(Long idProjet) {
        Projet projet = trouver(idProjet);
        projet.archiverProjet();
        return projetRepo.save(projet);
    }
    
    private void verifier(String titre, String imgURL, String lienExterne){
        if ( titre == null || titre.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est obligatoire.");
        }
        if ( titre.trim().length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est trop long.");
        }
        if ( imgURL != null && imgURL.length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'URL de l'image est trop long");
        }
        if ( lienExterne != null && lienExterne.length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le lien externe est trop long.");
        }
    }
    
    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Le projet n'existe pas");
    }
}
