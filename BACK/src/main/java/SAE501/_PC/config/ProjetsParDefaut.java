package SAE501._PC.config;

import SAE501._PC.entity.Image;
import SAE501._PC.entity.Projet;
import SAE501._PC.entity.Utilisateur;
import SAE501._PC.enums.Role;
import SAE501._PC.enums.TypeProjet;
import SAE501._PC.repository.ImageRepo;
import SAE501._PC.repository.ProjetRepo;
import SAE501._PC.repository.UtilisateurRepo;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

// Crée au démarrage les projets étudiants déjà présentés sur le site, publiés directement.
// @Order(2) : passe après PremierAdmin, car un projet a besoin d'un auteur (l'admin).
@Component
@Order(2)
public class ProjetsParDefaut implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(ProjetsParDefaut.class);

    // image = nom du fichier : les images restent dans le front (FRONT/src/images/paccueil/petudiants)
    private record ProjetDefaut(String cle, String titre, String contenu, TypeProjet type, String lienExterne, String image) {}

    // Dans l'ordre d'affichage sur le site
    private static final List<ProjetDefaut> PROJETS = List.of(
        new ProjetDefaut("LE_CUBE", "Le Cube", "Par Maxime Derènes, Témi Kergastel et Sébastian Chisiu", TypeProjet.SITE_WEB, "https://mloks77.github.io/SAE302-LeCube/", "lecube.webp"),
        new ProjetDefaut("ADAM_GOSMAT", "Adam Gosmat", "Par Adam Gosmat", TypeProjet.SITE_WEB, "https://adamgosmat.com/", "adamP.webp"),
        new ProjetDefaut("GLOBE_COLLABORATIF_3D", "Globe collaboratif 3D", "Par plusieurs élèves en MMI2", TypeProjet.SITE_WEB, "https://globemmi2.netlify.app/", "globe.webp"),
        new ProjetDefaut("CIRCUIT_DU_MANS", "Le circuit du Mans", "Par Mailys Borel, Océane lufundu et Maxime Monnerat", TypeProjet.MODELISATION_3D, "https://sae401-circuit-24h-du-mans.vercel.app/circuit2.html", "lemans.webp"),
        new ProjetDefaut("DATASENSE", "Datasense", "Par Mailys Borel, Sofiane Saidj, Rayane Adjaoud et Maxime Monnerat", TypeProjet.SITE_WEB, "https://dataviz-datasense.alwaysdata.net", "datasense.webp")
    );

    private final ProjetRepo projetRepo;
    private final ImageRepo imageRepo;
    private final UtilisateurRepo utilisateurRepo;

    public ProjetsParDefaut(ProjetRepo projetRepo, ImageRepo imageRepo, UtilisateurRepo utilisateurRepo) {
        this.projetRepo = projetRepo;
        this.imageRepo = imageRepo;
        this.utilisateurRepo = utilisateurRepo;
    }

    @Override
    public void run(String... args) {
        List<Utilisateur> admins = utilisateurRepo.findByRoleOrderByNomAsc(Role.ADMIN);
        if (admins.isEmpty()) { // pas d'auteur possible -> on ne crée rien
            log.warn("Aucun compte admin : projets par défaut non créés (renseignez APP_ADMIN_EMAIL et APP_ADMIN_PASSWORD).");
            return;
        }
        Long idAuteur = admins.get(0).getIdUtilisateur();

        // À l'envers : les projets publiés sont triés du plus récent au plus ancien,
        // donc le premier de la liste doit être publié en dernier pour s'afficher en premier
        for (ProjetDefaut defaut : PROJETS.reversed()) {
            Optional<Projet> existant = projetRepo.findFirstByCleDefaut(defaut.cle());
            if (existant.isEmpty()) {
                existant = projetRepo.findFirstByTitreIgnoreCase(defaut.titre());
            }
            if (existant.isPresent()) { // déjà créé lors d'un démarrage précédent
                existant.get().definirCleDefaut(defaut.cle());
                completerContenu(existant.get(), defaut.contenu());
                continue;
            }

            Image image = imageRepo.save(new Image(defaut.image()));
            Projet projet = new Projet(defaut.titre(), defaut.contenu(), defaut.type(), defaut.lienExterne(), idAuteur, List.of(image.getIdIMG()));
            projet.definirCleDefaut(defaut.cle());
            projet.publierProjet();
            projetRepo.save(projet);
        }
    }

    // Projet créé avant l'ajout des contenus : on remplit le contenu seulement s'il est vide (on n'écrase pas une modif de l'admin)
    private void completerContenu(Projet projet, String contenu) {
        if (projet.getContenu() != null && !projet.getContenu().isBlank()) { return; }
        projet.modifierProjet(projet.getTitre(), contenu, projet.getTypes(), projet.getLienExterne(), projet.getIdsIMG());
        projetRepo.save(projet);
    }
}
