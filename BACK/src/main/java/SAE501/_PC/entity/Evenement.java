package SAE501._PC.entity;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.*;
import org.hibernate.annotations.Formula;

@Entity
public class Evenement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idEvenement;
    @Column(nullable = false)
    private String titre;
    // Catégorie de l'événement
    private String type;
    @Column(nullable = false)
    private Instant debut;
    @Column(nullable = false)
    private Instant fin;
    @Lob // = Long Object -> ne limite pas a 255
    private String description;
    private String salle;
    private Integer capaciteMax;
    
    //JPA créé une autre table lorsqu'un attribut est une liste , la syntaxe est la suivante à chaque fois
    @ElementCollection(fetch = FetchType.EAGER)  //indique qu'il faut une autre table pour les images et le fetch c'est pour charger les deux tables en meme temps pour optimiser le temps
    @CollectionTable(name = "evenement_image" , joinColumns = @JoinColumn(name = "id_evenement"))
    @Column(name = "id_img")
    @OrderColumn(name = "position")
    private List<Long> idsIMG = new ArrayList<>();
    
    // Un événement appartient à une seule JPO (1..1) ; une JPO peut avoir plusieurs événements (1..*)
    @Column(nullable = false)
    private Long idJpo;

    @Formula("(select count(*) from inscription_evenement i where i.id_evenement = id_evenement and i.statut_inscription <> 'ANNULEE')")
    private Long nbrInscripts;

    public Evenement() {}

    public Evenement(String titre, String type, Instant debut, Instant fin, String description, String salle, Integer capaciteMax, Long idJpo, List<Long> idsIMG) {
        this.titre = titre;
        this.type = type;
        this.debut = debut;
        this.fin = fin;
        this.description = description;
        this.salle = salle;
        this.capaciteMax = capaciteMax;
        this.idJpo = idJpo;
        this.idsIMG = (idsIMG == null) ? new ArrayList<>() : new ArrayList<>(idsIMG); // si idsIMG = null , on créé une liste vide , (sinon quand on fait .size() etc , ça plante) -> ou on créé une copie des images qu'on a deja
    }

    public Long getIdEvenement() { return this.idEvenement; }
    public String getTitre() { return this.titre; }
    public String getType() { return this.type; }
    public Instant getDebut() { return this.debut; }
    public Instant getFin() { return this.fin; }
    public String getDescription() { return this.description; }
    public String getSalle() { return this.salle; }
    public Integer getCapaciteMax() { return this.capaciteMax; }
    public Long getNbrInscripts() { return this.nbrInscripts == null ? 0L : this.nbrInscripts; }
    public Long getIdJpo() { return this.idJpo; }
    public List<Long> getIdsIMG() { return this.idsIMG;} 

    public void modifierEvenement(String titre, String type, String description, String salle, Integer capaciteMax, List<Long> idsIMG) {
        this.titre = titre;
        this.type = type;
        this.description = description;
        this.salle = salle;
        this.capaciteMax = capaciteMax;
        this.idsIMG =(idsIMG == null) ? new ArrayList<>() : new ArrayList<>(idsIMG); // pareil ici
    }

    public void reprogrammer(Instant debut, Instant fin) {
        this.debut = debut;
        this.fin = fin;
    }
}
