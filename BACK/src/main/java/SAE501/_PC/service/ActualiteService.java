package SAE501._PC.service;

import SAE501._PC.entity.Actualite;
import SAE501._PC.enums.StatutActualite;
import SAE501._PC.repository.ActualiteRepo;
import SAE501._PC.repository.UtilisateurRepo;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
@Transactional //si une exception est levée, rien n'est enregistré en base
public class ActualiteService {

    private static final int LONGUEUR_MAX = 255; //taille des colonnes titre

    private final ActualiteRepo actualiteRepo;
    private final UtilisateurRepo utilisateurRepo; //vérifier que l'auteur existe
    private final ImageService imageService;

    public ActualiteService(ActualiteRepo actualiteRepo, UtilisateurRepo utilisateurRepo, ImageService imageService) {
        this.actualiteRepo = actualiteRepo;
        this.utilisateurRepo = utilisateurRepo;
        this.imageService = imageService;
    }

    // ---------- Lecture ----------

    //Toutes les actualités, brouillons et archives compris -> réservé à l'admin
    @Transactional(readOnly = true)
    public List<Actualite> listerToutes() {
        return actualiteRepo.findAll();
    }

    //Actualités visibles par tous, de la plus récente à la plus ancienne
    @Transactional(readOnly = true)
    public List<Actualite> listerPubliees() {
        return actualiteRepo.findByStatutActualiteOrderByDatePublicationDesc(StatutActualite.PUBLIE);
    }

    //Une actualité, quel que soit son statut -> 404 si elle n'existe pas
    @Transactional(readOnly = true)
    public Actualite trouver(Long idActualite) {
        return actualiteRepo.findById(idActualite).orElseThrow(() -> introuvable());
    }

    //Une actualité visible par tous -> 404 si elle n'existe pas ou n'est pas publiée
    @Transactional(readOnly = true)
    public Actualite trouverPubliee(Long idActualite) {
        Actualite actualite = trouver(idActualite);
        if (actualite.getStatutActualite() != StatutActualite.PUBLIE) {
            throw introuvable();
        }
        return actualite;
    }

    // ---------- Écriture ----------

    //idAuteur vient de la session (SessionAuth), jamais du front
    public Actualite creer(String titre, String contenu,  Long idAuteur, List<Long> idsIMG) {
        verifier(titre);
        if (!utilisateurRepo.existsById(idAuteur)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "L'auteur n'existe pas.");
        }
        imageService.verifierExistence(idsIMG);
        return actualiteRepo.save(new Actualite(titre.trim(), contenu,idAuteur,idsIMG));
    }

    public Actualite modifier(Long idActualite, String titre, String contenu, List<Long> idsIMG) {
        verifier(titre);
        Actualite actualite = trouver(idActualite);
        imageService.verifierExistence(idsIMG);
        actualite.modifierActualite(titre.trim(), contenu, idsIMG);
        return actualiteRepo.save(actualite);
    }

    public Actualite publier(Long idActualite) {
        Actualite actualite = trouver(idActualite);
        if (actualite.getStatutActualite() == StatutActualite.PUBLIE) { //sinon la date de publication serait écrasée
            throw new ResponseStatusException(HttpStatus.CONFLICT, "L'actualité est déjà publiée.");
        }
        actualite.publierActualite();
        return actualiteRepo.save(actualite);
    }

    public Actualite archiver(Long idActualite) {
        Actualite actualite = trouver(idActualite);
        actualite.archiverActualite();
        return actualiteRepo.save(actualite);
    }

    //Suppression définitive de l'actualité et ses images si elles ne servent plus
    public void supprimer(Long idActualite) {
        Actualite actualite = trouver(idActualite);
        List<Long> images = List.copyOf(actualite.getIdsIMG());
        actualiteRepo.delete(actualite);
        actualiteRepo.flush();
        imageService.supprimerSiInutilisees(images);
    }

    // ---------- Outils ----------

    private void verifier(String titre) {
        if (titre == null || titre.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est obligatoire.");
        }
        if (titre.trim().length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est trop long.");
        }
    }

    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "L'actualité n'existe pas.");
    }
}
