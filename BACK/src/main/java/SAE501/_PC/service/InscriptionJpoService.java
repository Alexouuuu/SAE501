package SAE501._PC.service;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import SAE501._PC.entity.InscriptionJPO;
import SAE501._PC.entity.JPO;
import SAE501._PC.enums.StatutInscription;
import SAE501._PC.repository.InscriptionJpoRepo;
import SAE501._PC.repository.JpoRepo;
import SAE501._PC.repository.UtilisateurRepo;
import SAE501._PC.repository.EvenementRepo;
import SAE501._PC.repository.InscriptionEvenementRepo;
import SAE501._PC.entity.InscriptionEvenement;
import SAE501._PC.entity.Evenement;

@Service 
@Transactional 
public class InscriptionJpoService {
    
    private final InscriptionJpoRepo inscriptionJpoRepo;
    private final JpoRepo jpoRepo;
    private final UtilisateurRepo utilisateurRepo;
    private final EvenementRepo evenementRepo;
    private final InscriptionEvenementRepo inscriptionEvenementRepo;
    
    public InscriptionJpoService(
        InscriptionJpoRepo inscriptionJpoRepo,
        JpoRepo jpoRepo,
        UtilisateurRepo utilisateurRepo,
        EvenementRepo evenementRepo,
        InscriptionEvenementRepo inscriptionEvenementRepo
    ) {
        this.inscriptionJpoRepo = inscriptionJpoRepo;
        this.jpoRepo = jpoRepo;
        this.utilisateurRepo = utilisateurRepo;
        this.evenementRepo = evenementRepo;
        this.inscriptionEvenementRepo = inscriptionEvenementRepo;
    }
    
    @Transactional(readOnly = true)
    public InscriptionJPO trouver(Long idInscriptionJpo) {
        return inscriptionJpoRepo.findById(idInscriptionJpo).orElseThrow(() -> introuvable());
    }
    
    @Transactional(readOnly = true)
    public List<InscriptionJPO> listerParJpo(Long idJpo) {
        if (idJpo == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'identifiant de la JPO ne peut etre nul.");
        }
        if (!jpoRepo.existsById(idJpo)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "La JPO n'existe pas.");
        }
        return inscriptionJpoRepo.findByIdJpoOrderByDateInscriptionAsc(idJpo);
    }
    
    @Transactional(readOnly = true)
    public List<InscriptionJPO> listerParUtilisateur(Long idUtilisateur) {
        return inscriptionJpoRepo.findByIdUtilisateurOrderByDateInscriptionDesc(idUtilisateur);
    }
    
    public InscriptionJPO inscrire(Long idUtilisateur, Long idJpo) {
        JPO jpo = jpoRepo.findById(idJpo).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "La JPO n'existe pas.")
        );
        if (!utilisateurRepo.existsById(idUtilisateur)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "L'utilisateur n'existe pas.");
        }
        if (inscriptionJpoRepo.existsByIdUtilisateurAndIdJpoAndStatutInscriptionNot(
            idUtilisateur,
            idJpo,
            StatutInscription.ANNULEE
        )) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "L'utilisateur est déjà inscrit.");
        }
        if (!jpo.isInscriptionPossible()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Les inscriptions sont fermées.");
        }
        if (jpo.estPassee()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "La Jpo est déjà passée.");
        }
        return inscriptionJpoRepo.save(new InscriptionJPO(idUtilisateur, idJpo));
    }
    
    public InscriptionJPO confirmer(Long idInscription) {
        InscriptionJPO inscriptionJPO = trouver(idInscription);
        if(inscriptionJPO.getStatutInscription() != StatutInscription.EN_ATTENTE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "L'inscription a déjà été traitée.");
        }
        inscriptionJPO.confirmer();
        return inscriptionJpoRepo.save(inscriptionJPO);
    }

    public InscriptionJPO modifierPresence(Long idInscription, Boolean present) {
        // Cet appel sert surtout pour la liste de présence faite par l'admin.
        InscriptionJPO inscriptionJpo = trouver(idInscription);
        if (inscriptionJpo.getStatutInscription() == StatutInscription.ANNULEE) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Impossible de noter la présence d'une inscription annulée."
            );
        }
        inscriptionJpo.modifierPresence(present);
        return inscriptionJpoRepo.save(inscriptionJpo);
    }
    
    public InscriptionJPO annuler(Long idInscription, Long idUtilisateur, boolean estAdmin) {
        InscriptionJPO inscriptionJpo = trouver(idInscription);
        if(!estAdmin && !inscriptionJpo.getIdUtilisateur().equals(idUtilisateur)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Vous n'etes pas administrateur ni la personne ayant fait la demande."
            );
        }
        if(inscriptionJpo.getStatutInscription() == StatutInscription.ANNULEE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "L'inscription a déjà été annulée.");
        }
        inscriptionJpo.annuler();
        // Une désinscription JPO annule aussi les activités de cette JPO auxquelles la personne était inscrite.
        Set<Long> activitesDeLaJpo = evenementRepo.findByIdJpoOrderByDebutAsc(inscriptionJpo.getIdJpo())
            .stream()
            .map(Evenement::getIdEvenement)
            .collect(Collectors.toSet());
        for (InscriptionEvenement inscriptionEvenement : inscriptionEvenementRepo.findByIdUtilisateurAndStatutInscriptionNot(
                inscriptionJpo.getIdUtilisateur(), StatutInscription.ANNULEE)) {
            if (activitesDeLaJpo.contains(inscriptionEvenement.getIdEvenement())) {
                inscriptionEvenement.annuler();
            }
        }
        return inscriptionJpoRepo.save(inscriptionJpo);
    }
        
    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "L'inscription avec cet identifiant n'existe pas.");
    }
}
