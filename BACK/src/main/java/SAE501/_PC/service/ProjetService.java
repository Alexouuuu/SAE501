package SAE501._PC.service;

import SAE501._PC.entity.Projet;
import SAE501._PC.enums.StatutProjet;
import SAE501._PC.enums.TypeProjet;
import SAE501._PC.repository.ActualiteRepo;
import SAE501._PC.repository.EvenementRepo;
import SAE501._PC.repository.ProjetRepo;
import SAE501._PC.repository.UtilisateurRepo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

@Service 
@Transactional 
public class ProjetService {
    
    private static final int LONGUEUR_MAX = 255; //taille des colonnes titre
    
    private final ProjetRepo projetRepo;
    private final ActualiteRepo actualiteRepo;
    private final EvenementRepo evenementRepo;
    private final UtilisateurRepo utilisateurRepo;
    private final ImageService imageService;
    
    public ProjetService(
        ProjetRepo projetRepo,
        ActualiteRepo actualiteRepo,
        EvenementRepo evenementRepo,
        UtilisateurRepo utilisateurRepo,
        ImageService imageService
    ) {
        this.projetRepo = projetRepo;
        this.actualiteRepo = actualiteRepo;
        this.evenementRepo = evenementRepo;
        this.utilisateurRepo = utilisateurRepo;
        this.imageService = imageService;
    }
    
    @Transactional(readOnly = true)
    public List<Projet> listerAllProjets() {
        return projetRepo.findByStatutProjetNotOrderByDatePublicationDesc(StatutProjet.SUPPRIME);
    }
    
    @Transactional(readOnly = true)
    public List<Projet> listerProjetsPublies() {
        return projetRepo.findByStatutProjetOrderByDatePublicationDesc(StatutProjet.PUBLIE);
    }
    
    @Transactional(readOnly = true)
    public Projet trouver(Long idProjet) {
        Projet projet = projetRepo.findById(idProjet).orElseThrow(() -> introuvable());
        if (projet.getStatutProjet() == StatutProjet.SUPPRIME) {
            throw introuvable();
        }
        return projet;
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
    public Projet creerProjet(
        String titre,
        String contenu,
        List<TypeProjet> types,
        String lienExterne,
        Long idAuteur,
        List<Long> idsIMG,
        LocalDate datePublication
    ) {
        verifier(titre, lienExterne);
        if(!utilisateurRepo.existsById(idAuteur)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"L'auteur n'existe pas.");
        }
        List<TypeProjet> typesVerifies = verifierTypes(types);
        imageService.verifierExistence(idsIMG);
        Projet projet = new Projet(titre.trim(), contenu, typesVerifies, lienExterne, idAuteur, idsIMG);
        projet.modifierDatePublication(datePublication);
        return projetRepo.save(projet);
    }
    
    public Projet modifier(
        Long idProjet,
        String titre,
        String contenu,
        List<TypeProjet> types,
        String lienExterne,
        List<Long> idsIMG,
        LocalDate datePublication
    ) {
        verifier(titre, lienExterne);
        Projet projet = trouver(idProjet);
        List<TypeProjet> typesVerifies = verifierTypes(types);
        imageService.verifierExistence(idsIMG); // vérifier avant de modifier
        List<Long> anciennesImages = List.copyOf(projet.getIdsIMG());
        projet.modifierProjet(titre.trim(), contenu, typesVerifies, lienExterne, idsIMG);
        projet.modifierDatePublication(datePublication);
        Projet enregistre = projetRepo.saveAndFlush(projet); // flush : la table projet_image est à jour
        // Photo remplacée : l'ancienne est supprimée si elle ne sert plus ailleurs
        imageService.supprimerSiInutilisees(anciennesImages);
        return enregistre;
    }

    public void supprimer(Long idProjet) {
        Projet projet = trouver(idProjet);
        List<Long> images = projet.supprimerProjet().stream().distinct().toList();
        projetRepo.save(projet);
        projetRepo.flush();
        projetRepo.supprimerImages(idProjet);
        for (Long idImage : images) {
            if (projetRepo.compterUtilisationsImage(idImage) == 0
                && actualiteRepo.compterUtilisationsImage(idImage) == 0
                && evenementRepo.compterUtilisationsImage(idImage) == 0) {
                imageService.supprimer(idImage);
            }
        }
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
        if ( titre.trim().length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est trop long.");
        }
        if ( lienExterne != null && lienExterne.length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le lien externe est trop long.");
        }
    }

    private List<TypeProjet> verifierTypes(List<TypeProjet> types) {
        if (types == null || types.isEmpty() || types.stream().anyMatch(Objects::isNull)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Sélectionnez au moins une catégorie.");
        }
        return types.stream().distinct().toList();
    }
    
    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Le projet n'existe pas");
    }
}
