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

    private static final int LONGUEUR_MAX = 255; //taille des colonnes titre et imgURL

    private final ActualiteRepo actualiteRepo;
    private final UtilisateurRepo utilisateurRepo; //vérifier que l'auteur existe

    public ActualiteService(ActualiteRepo actualiteRepo, UtilisateurRepo utilisateurRepo) {
        this.actualiteRepo = actualiteRepo;
        this.utilisateurRepo = utilisateurRepo;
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
    public Actualite creer(String titre, String contenu, String imgURL, Long idAuteur) {
        verifier(titre, imgURL);
        if (!utilisateurRepo.existsById(idAuteur)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "L'auteur n'existe pas.");
        }
        return actualiteRepo.save(new Actualite(titre.trim(), contenu, imgURL, idAuteur));
    }

    public Actualite modifier(Long idActualite, String titre, String contenu, String imgURL) {
        verifier(titre, imgURL);
        Actualite actualite = trouver(idActualite);
        actualite.modifierActualite(titre.trim(), contenu, imgURL);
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

    // ---------- Outils ----------

    private void verifier(String titre, String imgURL) {
        if (titre == null || titre.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est obligatoire.");
        }
        if (titre.trim().length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le titre est trop long.");
        }
        if (imgURL != null && imgURL.length() > LONGUEUR_MAX) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le lien de l'image est trop long.");
        }
    }

    private ResponseStatusException introuvable() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "L'actualité n'existe pas.");
    }
}
