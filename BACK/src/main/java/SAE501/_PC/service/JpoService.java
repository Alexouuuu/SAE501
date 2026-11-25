package SAE501._PC.service;

import SAE501._PC.entity.JPO;
import SAE501._PC.repository.JpoRepo;
import SAE501._PC.repository.UtilisateurRepo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service 
@Transactional 
public class JpoService {
    
    private static final int Longueur_max = 255; 
    
    private final JpoRepo jpoRepo;
    private final UtilisateurRepo utilisateurRepo;
    
    public JpoService(JpoRepo jpoRepo, UtilisateurRepo utilisateurRepo) {
        this.jpoRepo = jpoRepo;
        this.utilisateurRepo = utilisateurRepo;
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
        return JpoRepo.save(new JPO(titre.trim(), date));
    }
    
    public JPO modifier(Long idJpo, String titre, LocalDate date){
        verifier(titre, date);
        JPO jpo = trouver(idJpo);
        jpo.modifierJpo(titre.trim(), titre, date);
        return jpoRepo.save(jpo);
    }
    
    public JPO ouvrirInscriptions(Boolean inscriptionPossible) {
        JPO jpo = trouver(idJpo);
        jpo.isInscriptionPossible(true);
        return jpoRepo.save(jpo);
    }
    
    public JPO fermerInscriptions(Boolean inscriptionPossible) {
        JPO jpo = trouver(idJpo);
        jpo.isInscriptionPossible(false);
        return jpoRepo.save(jpo);
    }
    
    private void verifier(String titre, LocalDate date) {
        if (titre == null || titre.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est obligatoire.");
        }
        if (titre.trim().length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est trop long.");
        }
    }
    
    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "La JPO n'existe pas");
    }
}