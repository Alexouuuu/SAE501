package SAE501._PC.service;

import SAE501._PC.entity.Evenement;
import SAE501._PC.entity.JPO;
import SAE501._PC.repository.EvenementRepo;
import SAE501._PC.repository.JpoRepo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.time.Instant;

@Service 
@Transactional 
public class EvenementService {
    
    private static final int Longueur_max = 255;
    
    private final EvenementRepo evenementRepo;
    private final JpoRepo jpoRepo;
    private final ImageService imageService;
    
    public EvenementService(EvenementRepo evenementRepo, JpoRepo jpoRepo, ImageService imageService) {
        this.evenementRepo = evenementRepo;
        this.jpoRepo = jpoRepo;
        this.imageService = imageService;
    }
    
    @Transactional(readOnly = true)
    public List<Evenement> listerAllEvenements() {
        return evenementRepo.findAll();
    }
    
    @Transactional(readOnly = true)
    public Evenement trouver(Long idEvenement) {
        return evenementRepo.findById(idEvenement).orElseThrow(() -> introuvable());
    }
    
    @Transactional(readOnly = true)
    public List<Evenement> listerParJpo(Long idJpo) {
        if(idJpo == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'identifiant ne peut être nul.");
        }
        if(!jpoRepo.existsById(idJpo)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Aucune Jpo n'existe avec cet identifiant");
        }
        return evenementRepo.findByIdJpoOrderByDebutAsc(idJpo);
    }
    
    public Evenement creerEvenement(String titre,String type,Instant debut, Instant fin, String description,String salle, Integer capaciteMax, Long idJpo, List<Long> idsIMG) {
        verifier(titre, salle, type, capaciteMax);
        if(idJpo == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'identifiant de la JPO ne peut être nul.");
        }
        if(!jpoRepo.existsById(idJpo)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "La JPO n'existe pas");
        }
        verifierDates(debut, fin);
        imageService.verifierExistence(idsIMG);
        return evenementRepo.save(new Evenement(titre.trim(),type,debut,fin,description,salle,capaciteMax, idJpo, idsIMG));
    }
    
    public Evenement modifier(Long idEvenement, String titre, String type, String description, String salle, Integer capaciteMax, List<Long> idsIMG) {
        verifier(titre, salle, type, capaciteMax);
        Evenement evenement = trouver(idEvenement);
        if ( capaciteMax != null && capaciteMax > 0 && capaciteMax < evenement.getNbrInscripts()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Il ne peut pas y avoir plus d'inscrits que la capacité maximum.");
        }
        imageService.verifierExistence(idsIMG);
        evenement.modifierEvenement(titre.trim(), type, description, salle, capaciteMax, idsIMG);
        return evenementRepo.save(evenement);
    }
    
    public Evenement reprogrammer(Long idEvenement, Instant debut, Instant fin) {
        verifierDates(debut, fin);
        Evenement evenement = trouver(idEvenement);
        evenement.reprogrammer(debut, fin);
        return evenementRepo.save(evenement);
    }
    
    private void verifier(String titre,String salle, String type, Integer capaciteMax) {
        if (titre == null || titre.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est obligatoire.");
        }
        if (titre.trim().length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est trop long.");
        }
        if (capaciteMax != null && capaciteMax < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La capacité ne peut pas etre négative.");
        }
        if (type == null || type.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le type ne peut etre vide.");
        }
        if (type.trim().length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le type est trop Long.");
        }
        if (salle == null || salle.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Une salle doit etre attribuée à un evenement.");
        }
        if (salle.trim().length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La salle est trop Longue.");
        }
    }
    
    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "L'evenement n'existe pas.");
    }
    
    private void verifierDates(Instant debut, Instant fin) {
        if(debut == null || fin == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Une date ne peut pas être vide.");
        }
        if(debut.isAfter(fin)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le début ne peut pas etre apres la fin.");
        }
    }
}
