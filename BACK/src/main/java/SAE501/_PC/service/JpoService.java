package SAE501._PC.service;

import SAE501._PC.config.Fuseau;
import SAE501._PC.entity.Evenement;
import SAE501._PC.entity.JPO;
import SAE501._PC.repository.JpoRepo;
import SAE501._PC.repository.EvenementRepo;
import SAE501._PC.repository.InscriptionJpoRepo;
import SAE501._PC.repository.InscriptionEvenementRepo;
import SAE501._PC.repository.ReponseSondageRepo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Service
@Transactional
public class JpoService {

    private static final int LONGUEUR_MAX = 255;

    private final JpoRepo jpoRepo;
    private final EvenementRepo evenementRepo;
    private final InscriptionJpoRepo inscriptionJpoRepo;
    private final InscriptionEvenementRepo inscriptionEvenementRepo;
    private final ReponseSondageRepo reponseSondageRepo;

    public JpoService(
        JpoRepo jpoRepo,
        EvenementRepo evenementRepo,
        InscriptionJpoRepo inscriptionJpoRepo,
        InscriptionEvenementRepo inscriptionEvenementRepo,
        ReponseSondageRepo reponseSondageRepo
    ) {
        this.jpoRepo = jpoRepo;
        this.evenementRepo = evenementRepo;
        this.inscriptionJpoRepo = inscriptionJpoRepo;
        this.inscriptionEvenementRepo = inscriptionEvenementRepo;
        this.reponseSondageRepo = reponseSondageRepo;
    }

    @Transactional(readOnly = true)
    public List<JPO> listerAllJpos() {
        return jpoRepo.findAll();
    }

    @Transactional(readOnly = true)
    public JPO trouver(Long idJpo) {
        return jpoRepo.findById(idJpo).orElseThrow(() -> introuvable());
    }

    public JPO creerJpo(String titre, LocalDate date, LocalTime heureDebut, LocalTime heureFin, String lieu) {
        verifier(titre, date, heureDebut, heureFin, lieu);
        return jpoRepo.save(new JPO(titre.trim(), date, heureDebut, heureFin, nettoyer(lieu)));
    }

    public JPO modifier(Long idJpo, String titre, LocalDate date, LocalTime heureDebut, LocalTime heureFin, String lieu) {
        verifier(titre, date, heureDebut, heureFin, lieu);
        JPO jpo = trouver(idJpo);
        jpo.modifierJpo(titre.trim(), date, heureDebut, heureFin, nettoyer(lieu));
        // Une JPO déplacée dans le passé ne doit plus accepter d'inscriptions.
        if (jpo.estPassee()) {
            jpo.fermerInscriptions();
        }

        // Les activités gardent leurs heures mais passent à la nouvelle date de la JPO.
        // Si l'une d'elles sort des nouveaux horaires, l'exception annule toute la modification.
        for (Evenement evenement : evenementRepo.findByIdJpoOrderByDebutAsc(idJpo)) {
            Instant nouveauDebut = memeHeureLe(date, evenement.getDebut());
            Instant nouvelleFin = memeHeureLe(date, evenement.getFin());
            if (!jpo.couvre(nouveauDebut, nouvelleFin)) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "L'activité « " + evenement.getTitre() + " » sort des nouveaux horaires de la JPO."
                );
            }
            evenement.reprogrammer(nouveauDebut, nouvelleFin);
        }
        return jpoRepo.save(jpo);
    }

    public JPO ouvrirInscription(Long idJpo) {
        JPO jpo = trouver(idJpo);
        if (jpo.estPassee()) {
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

    // Supprimer une JPO enlève aussi ses activités, toutes les inscriptions liées et les réponses au sondage.
    public void supprimer(Long idJpo) {
        trouver(idJpo);
        List<Evenement> activites = evenementRepo.findByIdJpoOrderByDebutAsc(idJpo);
        for (Evenement activite : activites) {
            inscriptionEvenementRepo.deleteByIdEvenement(activite.getIdEvenement());
        }
        evenementRepo.deleteAll(activites);
        inscriptionJpoRepo.deleteByIdJpo(idJpo);
        reponseSondageRepo.deleteByIdJpo(idJpo);
        jpoRepo.deleteById(idJpo);
    }

    // Même heure (en heure de Paris), mais à une autre date.
    private Instant memeHeureLe(LocalDate date, Instant instant) {
        LocalTime heure = instant.atZone(Fuseau.PARIS).toLocalTime();
        return LocalDateTime.of(date, heure).atZone(Fuseau.PARIS).toInstant();
    }

    private String nettoyer(String lieu) {
        return lieu == null || lieu.isBlank() ? null : lieu.trim();
    }

    private void verifier(String titre, LocalDate date, LocalTime heureDebut, LocalTime heureFin, String lieu) {
        if (titre == null || titre.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est obligatoire.");
        }
        if (titre.trim().length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est trop long.");
        }
        if (date == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La date ne peut pas etre vide.");
        }
        if (heureDebut != null && heureFin != null && !heureFin.isAfter(heureDebut)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "L'heure de fin doit être après l'heure de début."
            );
        }
        if (lieu != null && lieu.trim().length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le lieu est trop long.");
        }
    }

    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "La JPO n'existe pas");
    }
}
