package SAE501._PC.service;

import java.time.Instant;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import SAE501._PC.entity.Evenement;
import SAE501._PC.entity.InscriptionEvenement;
import SAE501._PC.enums.StatutInscription;
import SAE501._PC.repository.EvenementRepo;
import SAE501._PC.repository.InscriptionEvenementRepo;
import SAE501._PC.repository.UtilisateurRepo;
import SAE501._PC.repository.JpoRepo;
import SAE501._PC.repository.InscriptionJpoRepo;

@Service 
@Transactional 
public class InscriptionEvenementService {
    
    private final InscriptionEvenementRepo inscriptionEvenementRepo;
    private final EvenementRepo evenementRepo;
    private final UtilisateurRepo utilisateurRepo;
    private final InscriptionJpoRepo inscriptionJpoRepo;
    
    public InscriptionEvenementService(
        InscriptionEvenementRepo inscriptionEvenementRepo,
        EvenementRepo evenementRepo,
        UtilisateurRepo utilisateurRepo,
        InscriptionJpoRepo inscriptionJpoRepo
    ) {
        this.inscriptionEvenementRepo = inscriptionEvenementRepo;
        this.evenementRepo = evenementRepo;
        this.utilisateurRepo = utilisateurRepo;
        this.inscriptionJpoRepo = inscriptionJpoRepo;
    }
    
    @Transactional(readOnly = true)
    public InscriptionEvenement trouver(Long idInscriptionEvenement) {
        return inscriptionEvenementRepo.findById(idInscriptionEvenement).orElseThrow(() -> introuvable());
    }
    
    @Transactional(readOnly = true)
    public List<InscriptionEvenement> listerParEvenement(Long idEvenement) {
        if (idEvenement == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'identifiant de l'evenement ne peut etre nul.");
        }
        if (!evenementRepo.existsById(idEvenement)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "L'evenement n'existe pas");
        }
        return inscriptionEvenementRepo.findByIdEvenementOrderByIdInscriptionEvenementAsc(idEvenement);
    }
    
    @Transactional(readOnly = true)
    public List<InscriptionEvenement> listerParUtilisateur(Long idUtilisateur) {
        return inscriptionEvenementRepo.findByIdUtilisateurOrderByIdInscriptionEvenementDesc(idUtilisateur);
    }
    
    // READ_COMMITTED : après avoir attendu le verrou, le comptage voit les inscriptions
    // que l'autre requête vient d'enregistrer.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public InscriptionEvenement inscrire(Long idUtilisateur, Long idEvenement) {
        // Verrou sur l'activité : deux inscriptions simultanées passent l'une après l'autre.
        Evenement evenement = evenementRepo.verrouiller(idEvenement).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "L'Evenement n'existe pas.")
        );
        if(!utilisateurRepo.existsById(idUtilisateur)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "L'Utilisateur n'existe pas.");
        }
        // On empêche l'inscription à une activité sans inscription active à la JPO.
        if (!inscriptionJpoRepo.existsByIdUtilisateurAndIdJpoAndStatutInscriptionNot(
                idUtilisateur, evenement.getIdJpo(), StatutInscription.ANNULEE)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Inscrivez-vous d'abord à la JPO.");
        }
        if(evenement.getDebut().isBefore(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "L'evenement est déjà passé.");
        }
        if(inscriptionEvenementRepo.existsByIdUtilisateurAndIdEvenementAndStatutInscriptionNot(
            idUtilisateur,
            idEvenement,
            StatutInscription.ANNULEE
        )) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "L'utilisateur est déjà inscrit.");
        }
        Integer capacite = evenement.getCapaciteMax(); // 0 ou vide = pas de limite
        if(capacite != null && capacite > 0
            && inscriptionEvenementRepo.countByIdEvenementAndStatutInscriptionNot(idEvenement, StatutInscription.ANNULEE) >= capacite) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "L'evenement est complet.");
        }
        verifierPasDeChevauchement(idUtilisateur, evenement);
        return inscriptionEvenementRepo.save(new InscriptionEvenement(idUtilisateur, idEvenement));
    }

    // Refuse une activité qui a lieu en même temps qu'une autre où la personne est déjà inscrite.
    private void verifierPasDeChevauchement(Long idUtilisateur, Evenement nouvelle) {
        List<Long> idsDejaInscrits = inscriptionEvenementRepo
            .findByIdUtilisateurAndStatutInscriptionNot(idUtilisateur, StatutInscription.ANNULEE)
            .stream()
            .map(InscriptionEvenement::getIdEvenement)
            .toList();
        for (Evenement autre : evenementRepo.findAllById(idsDejaInscrits)) {
            // Deux créneaux se chevauchent si chacun commence avant la fin de l'autre.
            if (nouvelle.getDebut().isBefore(autre.getFin()) && autre.getDebut().isBefore(nouvelle.getFin())) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Vous êtes déjà inscrit à « " + autre.getTitre() + " » sur ce créneau."
                );
            }
        }
    }
    
    public InscriptionEvenement confirmer(Long idInscription) {
        InscriptionEvenement inscriptionEvenement = trouver(idInscription);
        if(inscriptionEvenement.getStatutInscription() != StatutInscription.EN_ATTENTE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Aucune inscription en attente.");
        }
        inscriptionEvenement.confirmer();
        return inscriptionEvenementRepo.save(inscriptionEvenement);
    }
    
    public InscriptionEvenement annuler(Long idInscription, Long idUtilisateur, boolean estAdmin) {
        InscriptionEvenement inscriptionEvenement = trouver(idInscription);
        if(!estAdmin && !inscriptionEvenement.getIdUtilisateur().equals(idUtilisateur)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Vous n'etes pas administrateur ni l'utilisateur concerné."
            );
        }
        if(inscriptionEvenement.getStatutInscription() == StatutInscription.ANNULEE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "L'inscription a déjà été annulée.");
        }
        inscriptionEvenement.annuler();
        return inscriptionEvenementRepo.save(inscriptionEvenement);
    }

    // Pour que le jour J , l'admin puisse faire l'appel
    public InscriptionEvenement modifierPresence(Long idInscription, Boolean present) {
        InscriptionEvenement inscriptionEvenement = trouver(idInscription);
        if (inscriptionEvenement.getStatutInscription() == StatutInscription.ANNULEE) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Impossible de noter la présence d'une inscription annulée."
            );
        }
        inscriptionEvenement.modifierPresence(present);
        return inscriptionEvenementRepo.save(inscriptionEvenement);
    }

    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "L'inscription n'existe pas.");
    }
}
