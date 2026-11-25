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

@Service 
@Transactional 
public class EvenementService {
    
    private static final int Longueur_max = 255;
    
    private final EvenementRepo evenementRepo;
    private final JpoRepo jpoRepo;
    
    public EvenementService(EvenementRepo evenementRepo, JPO JpoRepo) {
        this.evenementRepo = evenementRepo;
        this.jpoRepo = jpoRepo;
    }
    
    @Transactional(readOnly = true)
    public List<Evenement> listerAllEvenements() {
        return evenementRepo.findAll();
    }
    
    @Transactional(readOnly = true)
    public Evenement trouver(Long idEvenement) {
        return evenementRepo.findById(idEvenement).orElseThrow(() -> introuvable());
    }
    
    public Evenement creerEvenement(String titre, String description, Long idJpo) {
        verifier(titre, description);
        if(!jpoRepo.existsById(idEvenement)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "L'evenement n'existe pas");
        }
        return evenementRepo.save(new Evenement(titre.trim(), description, idJpo));
    }
    
    public Evenement modifier(Long idEvenement, String titre, String description) {
        verifier(titre, description);
        Evenement evenement = trouver(idEvenement);
        evenement.modifierEvenement(titre.trim(), description);
        return evenementRepo.save(evenement);
    }
    
    private void verifier(String titre) {
        if (titre == null || titre.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est obligatoire.");
        }
        if (titre.trim().length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est trop long.");
        }
    }
    
    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "L'evenement n'existe pas.");
    }
}
