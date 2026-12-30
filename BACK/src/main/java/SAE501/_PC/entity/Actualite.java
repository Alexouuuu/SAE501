package SAE501._PC.entity;

import SAE501._PC.enums.StatutActualite;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.hibernate.annotations.Formula;

import jakarta.persistence.*;

@Entity
public class Actualite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idActualite;
    @Column(nullable = false)
    private String titre;
    @Lob  // Lob = Large Object -> Ne limite pas à 255 caractères , utile pour pas rédiger des articles de 255 caractères.
    private String contenu;
    private Instant datePublication;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutActualite statutActualite = StatutActualite.BROUILLON;
    
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "actualite_image", joinColumns = @JoinColumn(name="id_actualite"))
    @Column(name="id_img")
    @OrderColumn(name ="position")
    private List<Long> idsIMG = new ArrayList<>();
    
    // Une actualité a un seul auteur (1..1) ; un utilisateur peut écrire plusieurs actualités (1..*)
    @Column(nullable = false)
    private Long idAuteur;

    // Prénom et nom de l'auteur, lus dans la table utilisateur
    @Formula("(select concat(u.prenom, ' ', u.nom) from utilisateur u where u.id_utilisateur = id_auteur)")
    private String auteur;

    public Actualite() {}

    public Actualite(String titre, String contenu, Long idAuteur, List<Long> idsIMG) {
        this.titre = titre;
        this.contenu = contenu;
        this.idAuteur = idAuteur;
        this.idsIMG = (idsIMG == null) ? new ArrayList<>() : new ArrayList<>(idsIMG);
    }

    public Long getIdActualite() { return this.idActualite; }
    public String getTitre() { return this.titre; }
    public String getContenu() { return this.contenu; }
    public Instant getDatePublication() { return this.datePublication; }
    public StatutActualite getStatutActualite() { return this.statutActualite; }
    public Long getIdAuteur() { return this.idAuteur; }
    public String getAuteur() { return this.auteur; }
    public List<Long> getIdsIMG() { return this.idsIMG;}

    public void modifierActualite(String titre, String contenu, List<Long> idsIMG) {
        this.titre = titre;
        this.contenu = contenu;
        this.idsIMG = (idsIMG == null) ? new ArrayList<>() : new ArrayList<>(idsIMG);
    }

    // Passe l'actualité en PUBLIE et enregistre la date de publication
    public void publierActualite() {
        this.statutActualite = StatutActualite.PUBLIE;
        this.datePublication = Instant.now();
    }

    public void archiverActualite() {
        this.statutActualite = StatutActualite.ARCHIVE;
    }
}
