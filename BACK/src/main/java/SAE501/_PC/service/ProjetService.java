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
    
    private static final int Longueur_max = 255; //taille des colonnes titre
    
    private final ProjetRepo projetRepo;
    private final UtilisateurRepo utilisateurRepo;
    private final ImageService imageService;
    
    public ProjetService(ProjetRepo projetRepo, UtilisateurRepo utilisateurRepo, ImageService imageService) {
        this.projetRepo = projetRepo;
        this.utilisateurRepo = utilisateurRepo;
        this.imageService = imageService;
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
    public Projet creerProjet(String titre, String contenu, TypeProjet type, String lienExterne, Long idAuteur, List<Long> idsIMG) {
        verifier(titre, lienExterne);
        if(!utilisateurRepo.existsById(idAuteur)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"L'auteur n'existe pas.");
        }
        imageService.verifierExistence(idsIMG);
        return projetRepo.save(new Projet(titre.trim(), contenu, type, lienExterne, idAuteur, idsIMG));
    }
    
    public Projet modifier(Long idProjet, String titre, String contenu, TypeProjet type, String lienExterne, List<Long> idsIMG) {
        verifier(titre, lienExterne);
        Projet projet = trouver(idProjet);
        imageService.verifierExistence(idsIMG); // vérifier avant de modifier
        projet.modifierProjet(titre.trim(), contenu, type, lienExterne, idsIMG);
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
    
    private void verifier(String titre, String lienExterne){
        if ( titre == null || titre.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est obligatoire.");
        }
        if ( titre.trim().length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est trop long.");
        }
        if ( lienExterne != null && lienExterne.length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le lien externe est trop long.");
        }
    }
    
    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Le projet n'existe pas");
    }
}
