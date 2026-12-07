package SAE501._PC.service;

import SAE501._PC.entity.JPO;
import SAE501._PC.repository.JpoRepo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.time.LocalDate;

@Service 
@Transactional 
public class JpoService {
    
    private static final int Longueur_max = 255; 
    
    private final JpoRepo jpoRepo;
    
    public JpoService(JpoRepo jpoRepo) {
        this.jpoRepo = jpoRepo;
    }
    
    @Transactional(readOnly = true)
    public List<JPO> listerAllJpos() {
        return jpoRepo.findAll();
    }
    
    @Transactional(readOnly = true)
    public JPO trouver(Long idJpo) {
        return jpoRepo.findById(idJpo).orElseThrow(() -> introuvable());
    }
    
    public JPO creerJpo(String titre, LocalDate date) {
        verifier(titre, date);
        return jpoRepo.save(new JPO(titre.trim(), date));
    }
    
    public JPO modifier(Long idJpo, String titre, LocalDate date){
        verifier(titre, date);
        JPO jpo = trouver(idJpo);
        jpo.modifierJpo(titre.trim(), date);
        return jpoRepo.save(jpo);
    }
    
    public JPO ouvrirInscription(Long idJpo) {
        JPO jpo = trouver(idJpo);
        if (jpo.getDate().isBefore(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Impossible d'ouvrir les inscriptions d'une JPO passée.");
        }
        jpo.ouvrirInscriptions();
        return jpoRepo.save(jpo);
    }
    
    public JPO fermerInscription(Long idJpo) {
        JPO jpo = trouver(idJpo);
        jpo.fermerInscriptions();
        return jpoRepo.save(jpo);
    }
    
    private void verifier(String titre, LocalDate date) {
        if (titre == null || titre.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est obligatoire.");
        }
        if (titre.trim().length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est trop long.");
        }
        if (date == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La date ne peut pas etre vide.");
        }
    }
    
    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "La JPO n'existe pas");
    }
}