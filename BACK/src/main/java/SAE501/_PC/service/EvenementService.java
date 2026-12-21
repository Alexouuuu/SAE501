package SAE501._PC.service;

import SAE501._PC.entity.Evenement;
import SAE501._PC.entity.JPO;
import SAE501._PC.repository.EvenementRepo;
import SAE501._PC.repository.JpoRepo;
import SAE501._PC.repository.InscriptionEvenementRepo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.time.Instant;

@Service
@Transactional
public class EvenementService {

    private static final int LONGUEUR_MAX = 255;

    private final EvenementRepo evenementRepo;
    private final JpoRepo jpoRepo;
    private final ImageService imageService;
    private final InscriptionEvenementRepo inscriptionEvenementRepo;

    public EvenementService(
        EvenementRepo evenementRepo,
        JpoRepo jpoRepo,
        ImageService imageService,
        InscriptionEvenementRepo inscriptionEvenementRepo
    ) {
        this.evenementRepo = evenementRepo;
        this.jpoRepo = jpoRepo;
        this.imageService = imageService;
        this.inscriptionEvenementRepo = inscriptionEvenementRepo;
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

    public Evenement creerEvenement(
        String titre,
        String type,
        Instant debut,
        Instant fin,
        String description,
        String salle,
        Integer capaciteMax,
        Long idJpo,
        List<Long> idsIMG
    ) {
        verifier(titre, salle, type, capaciteMax);
        if(idJpo == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'identifiant de la JPO ne peut être nul.");
        }
        verifierCreneau(debut, fin, jpoDe(idJpo));
        imageService.verifierExistence(idsIMG);
        return evenementRepo.save(new Evenement(
            titre.trim(),
            type,
            debut,
            fin,
            description,
            salle,
            capaciteMax,
            idJpo,
            idsIMG
        ));
    }

    // Modifie les infos ET les horaires en une seule fois : si quelque chose est refusé, rien n'est enregistré.
    public Evenement modifier(
        Long idEvenement,
        String titre,
        String type,
        Instant debut,
        Instant fin,
        String description,
        String salle,
        Integer capaciteMax,
        List<Long> idsIMG
    ) {
        verifier(titre, salle, type, capaciteMax);
        Evenement evenement = trouver(idEvenement);
        verifierCreneau(debut, fin, jpoDe(evenement.getIdJpo()));
        if ( capaciteMax != null && capaciteMax > 0 && capaciteMax < evenement.getNbrInscripts()) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Il ne peut pas y avoir plus d'inscrits que la capacité maximum."
            );
        }
        imageService.verifierExistence(idsIMG);
        List<Long> anciennesImages = List.copyOf(evenement.getIdsIMG());
        evenement.modifierEvenement(titre.trim(), type, description, salle, capaciteMax, idsIMG);
        evenement.reprogrammer(debut, fin);
        Evenement enregistre = evenementRepo.saveAndFlush(evenement); // flush : la table evenement_image est à jour
        // Images retirées de l'activité : supprimées si elles ne servent plus ailleurs
        imageService.supprimerSiInutilisees(anciennesImages);
        return enregistre;
    }

    public void supprimer(Long idEvenement) {
        Evenement evenement = trouver(idEvenement);
        List<Long> images = List.copyOf(evenement.getIdsIMG());
        // Les inscriptions ne doivent pas rester après la suppression d'une activité.
        inscriptionEvenementRepo.deleteByIdEvenement(idEvenement);
        evenementRepo.delete(evenement);
        evenementRepo.flush();
        // Ses images sont supprimées aussi, sauf si elles servent encore ailleurs
        imageService.supprimerSiInutilisees(images);
    }

    private JPO jpoDe(Long idJpo) {
        return jpoRepo.findById(idJpo)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "La JPO n'existe pas."));
    }

    // Une activité a lieu le jour de sa JPO, pendant ses horaires, et finit après avoir commencé.
    private void verifierCreneau(Instant debut, Instant fin, JPO jpo) {
        if(debut == null || fin == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Une date ne peut pas être vide.");
        }
        if(!fin.isAfter(debut)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La fin doit être après le début.");
        }
        if (!jpo.couvre(debut, fin)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Les activités doivent avoir lieu le jour de la JPO, pendant ses horaires."
            );
        }
    }

    private void verifier(String titre,String salle, String type, Integer capaciteMax) {
        if (titre == null || titre.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est obligatoire.");
        }
        if (titre.trim().length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est trop long.");
        }
        if (capaciteMax != null && capaciteMax < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La capacité ne peut pas etre négative.");
        }
        if (type == null || type.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le type ne peut etre vide.");
        }
        if (type.trim().length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le type est trop Long.");
        }
        if (salle == null || salle.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Une salle doit etre attribuée à un evenement.");
        }
        if (salle.trim().length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La salle est trop Longue.");
        }
    }

    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "L'evenement n'existe pas.");
    }
}
