package SAE501._PC.service;

import SAE501._PC.entity.JPO;
import SAE501._PC.repository.JpoRepo;
import SAE501._PC.repository.EvenementRepo;
import SAE501._PC.repository.InscriptionJpoRepo;
import SAE501._PC.repository.InscriptionEvenementRepo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.LocalDateTime;

@Service 
@Transactional 
public class JpoService {
    
    private static final int Longueur_max = 255; 
    
    private final JpoRepo jpoRepo;
    private final EvenementRepo evenementRepo;
    private final InscriptionJpoRepo inscriptionJpoRepo;
    private final InscriptionEvenementRepo inscriptionEvenementRepo;
    
    public JpoService(
        JpoRepo jpoRepo,
        EvenementRepo evenementRepo,
        InscriptionJpoRepo inscriptionJpoRepo,
        InscriptionEvenementRepo inscriptionEvenementRepo
    ) {
        this.jpoRepo = jpoRepo;
        this.evenementRepo = evenementRepo;
        this.inscriptionJpoRepo = inscriptionJpoRepo;
        this.inscriptionEvenementRepo = inscriptionEvenementRepo;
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
        return creerJpo(titre, date, null, null, null);
    }

    public JPO creerJpo(String titre, LocalDate date, LocalTime heureDebut, LocalTime heureFin, String lieu) {
        verifier(titre, date, heureDebut, heureFin, lieu);
        return jpoRepo.save(new JPO(titre.trim(), date, heureDebut, heureFin, lieu == null ? null : lieu.trim()));
    }
    
    public JPO modifier(Long idJpo, String titre, LocalDate date){
        return modifier(idJpo, titre, date, null, null, null);
    }

    public JPO modifier(
        Long idJpo,
        String titre,
        LocalDate date,
        LocalTime heureDebut,
        LocalTime heureFin,
        String lieu
    ) {
        verifier(titre, date, heureDebut, heureFin, lieu);
        JPO jpo = trouver(idJpo);
        jpo.modifierJpo(titre.trim(), date, heureDebut, heureFin, lieu == null ? null : lieu.trim());
        JPO enregistrée = jpoRepo.save(jpo);

        // On garde les heures des activités mais on les déplace à la nouvelle date de la JPO.
        ZoneId zone = ZoneId.of("Europe/Paris");
        for (var evenement : evenementRepo.findByIdJpoOrderByDebutAsc(idJpo)) {
            LocalTime heureDebutActivite = ZonedDateTime.ofInstant(evenement.getDebut(), zone).toLocalTime();
            LocalTime heureFinActivite = ZonedDateTime.ofInstant(evenement.getFin(), zone).toLocalTime();
            var nouveauDebut = LocalDateTime.of(date, heureDebutActivite).atZone(zone).toInstant();
            var nouvelleFin = LocalDateTime.of(date, heureFinActivite).atZone(zone).toInstant();
            evenement.reprogrammer(nouveauDebut, nouvelleFin);
            evenementRepo.save(evenement);
        }
        return enregistrée;
    }
    
    public JPO ouvrirInscription(Long idJpo) {
        JPO jpo = trouver(idJpo);
        if (jpo.getDate().isBefore(LocalDate.now())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Impossible d'ouvrir les inscriptions d'une JPO passée."
            );
        }
        jpo.ouvrirInscriptions();
        return jpoRepo.save(jpo);
    }
    
    public JPO fermerInscription(Long idJpo) {
        JPO jpo = trouver(idJpo);
        jpo.fermerInscriptions();
        return jpoRepo.save(jpo);
    }
    
    public void supprimer(Long idJpo) {
        trouver(idJpo);
        // Supprimer une JPO enlève aussi ses activités et toutes les inscriptions liées.
        for (var evenement : evenementRepo.findByIdJpoOrderByDebutAsc(idJpo)) {
            inscriptionEvenementRepo.deleteByIdEvenement(evenement.getIdEvenement());
        }
        inscriptionJpoRepo.deleteByIdJpo(idJpo);
        evenementRepo.deleteAll(evenementRepo.findByIdJpoOrderByDebutAsc(idJpo));
        jpoRepo.deleteById(idJpo);
    }

    private void verifier(String titre, LocalDate date, LocalTime heureDebut, LocalTime heureFin, String lieu) {
        if (titre == null || titre.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est obligatoire.");
        }
        if (titre.trim().length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est trop long.");
        }
        if (date == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La date ne peut pas etre vide.");
        }
        if (heureDebut != null && heureFin != null && heureDebut.isAfter(heureFin)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "L'heure de début ne peut pas être après l'heure de fin."
            );
        }
        if (lieu != null && lieu.trim().length() > Longueur_max) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le lieu est trop long.");
        }
    }
    
    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "La JPO n'existe pas");
    }
}